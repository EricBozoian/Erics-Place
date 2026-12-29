"""Collect published event fields, keeping editorial entries and browser IDs stable."""
import concurrent.futures as futures
import datetime as dt
import hashlib
import html
import json
import os
import re
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen, HTTPRedirectHandler, build_opener
from urllib.robotparser import RobotFileParser
from urllib.error import HTTPError
from zoneinfo import ZoneInfo

ET = ZoneInfo("America/New_York")
ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "events-data.json"
CATEGORIES = dict(zip("FTVOWSMRU", [
    "Festivals & markets","Music & theater","Movies","Outdoors & nature",
    "Classes & workshops","Social & games","Museums & culture",
    "Sports & recreation","Unusual finds"]))
AGENT = 'FunFinder/1.0 (+https://ericbozoian.github.io/Erics-Place/events.html)'
STATES = dict(zip(['new hampshire','massachusetts','vermont','maine','rhode island','connecticut'],
                  ['NH','MA','VT','ME','RI','CT']))

def sources():
    lines = (ROOT/'finder/sources.txt').read_text().splitlines()
    return [line.split('|') for line in lines if line and not line.startswith('#')]

def clean(value):
    return ' '.join(html.unescape(re.sub('<[^>]*>', ' ', str(value or ''))).split())

def norm(value):
    return re.sub('[^a-z0-9]', '', clean(value).lower())

def timestamp(value):
    raw = str(value).strip()
    if len(raw)==10:
        return dt.date.fromisoformat(raw).isoformat(), None
    t = dt.datetime.fromisoformat(raw.replace('Z','+00:00'))
    if t.tzinfo:
        t = t.astimezone(ET)
    return t.date().isoformat(), t.strftime('%H:%M')

class Schema(HTMLParser):
    def __init__(self):
        super().__init__()
        self.data = []
        self.links = []
        self.reading = False

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            link = dict(attrs).get('href')
            if link and re.search(r'/(?:events?|event-details|shows?|performances?|concerts?|tickets-events|programs|view-by-date)/[^?#/]',link,re.I):
                self.links.append(link)
        if tag == 'script':
            self.reading = 'ld+json' in (dict(attrs).get('type') or '').lower()

    def handle_endtag(self, tag):
        if tag == 'script':
            self.reading = False

    def handle_data(self, value):
        if self.reading:
            try:
                self.data.extend(walk(json.loads(value.strip())))
            except ValueError:
                pass

def walk(value):
    if isinstance(value, dict):
        if 'startDate' in value and 'event' in str(value.get('@type','')).lower():
            yield value
        for child in value.values():
            yield from walk(child)
    if isinstance(value,list):
        for child in value:
            yield from walk(child)

def tribe(item):
    venue = item.get('venue') or {}
    if isinstance(venue,list):
        venue = venue[0] if venue else {}
    return dict(name=item['title'],url=item['url'],description=item.get('description'),
        startDate=item['start_date'][:10] if item.get('all_day') else item['start_date'],
        endDate=item.get('end_date','')[:10] if item.get('all_day') else item.get('end_date'),
        location=dict(name=venue.get('venue'),address=dict(streetAddress=venue.get('address'),
            addressLocality=venue.get('city'), addressRegion=venue.get('stateprovince') or venue.get('state'))),
        eventStatus=item.get('event_status'),isAccessibleForFree=clean(item.get('cost')).lower()=='free')

TOWNS={town[:-3]+', '+town[-2:]:int(mi) for town,mi,_,_ in sources()}
TOWNS.update({'Mason, NH':9,'Greenfield, NH':13,'Rindge, NH':22,'Swanzey, NH':33,'Auburn, NH':20,'Exeter, NH':40,'Newmarket, NH':41})

def normalize(item, source, today):
    town, miles, code, page = source
    title = clean(item.get('name'))
    if not title or len(title)>250:
        raise ValueError('title')
    start, clock = timestamp(item['startDate'])
    end, finish = timestamp(item['endDate']) if item.get('endDate') else (start,None)
    if end < start or (dt.date.fromisoformat(end)-dt.date.fromisoformat(start)).days>365:
        raise ValueError('range')
    if end < today or (dt.date.fromisoformat(start)-dt.date.fromisoformat(today)).days>180:
        return None
    loc = item.get('location') or {}
    if isinstance(loc,list):
        loc = loc[0] if loc else {}
    if isinstance(loc,str):
        loc = dict(name=loc)
    if 'virtual' in str(loc.get('@type')).lower() or 'onlineevent' in str(item.get('eventAttendanceMode')).lower():
        return None
    address = loc.get('address') or {}
    v = clean(loc.get('name'))
    city, state = town.rsplit(' ',1)
    street = ''
    if isinstance(address,dict):
        street = clean(address.get('streetAddress'))
        locality = clean(address.get('addressLocality'))
        region = clean(address.get('addressRegion'))
        if region:
            region = STATES.get(region.lower(),region.upper())
            if region not in STATES.values():
                return None
        if locality and norm(locality)!=norm(city) or region and region!=state:
            if not locality or not region:
                raise ValueError('incomplete location')
            city,state,miles = locality,region,None
    else:
        street = clean(address)
    if not v and not street:
        raise ValueError('no venue')
    if not item.get('url'):
        raise ValueError('no source')
    link = urljoin('https://'+page,item['url'])
    if link.startswith('http://'):
        link = 'https://'+link[7:]
    parsed = urlsplit(link)
    if parsed.scheme!='https' or not parsed.hostname or parsed.username or len(link)>1500:
        raise ValueError('bad link')
    status = str(item.get('eventStatus','')).lower()
    if 'postpon' in status or 'postponed' in title.lower():
        raise ValueError('pending')
    cancelled = 'cancel' in status or re.search(r'\bcancell?ed\b', title,re.I)
    title = re.sub(r'^(?:cancell?ed)\s*[:–-]?\s*','',title,flags=re.I)
    for pattern, key in [(r'workshop|class\b|woodworking|pottery|lapidary','W'),
                         (r'board game|trivia|game night','S'), (r'hike|birding|snowshoe','O'),
                         (r'murder mystery|ghost tour','U'),(r'film screening|movie night','V'),
                         (r'farmers.? market|festival','F')]:
        if re.search(pattern,title,re.I):
            code=key
            break
    free = item.get('isAccessibleForFree') is True
    town = city+', '+state
    if town=='Kittery, NH':
        town='Kittery, ME'
    if miles is None:
        miles=TOWNS.get(town)
    key = '|'.join((norm(title),norm(town),start,clock or '',norm(v)))
    return dict(id='auto-'+hashlib.sha256(key.encode()).hexdigest()[:20],
        title=title,category=CATEGORIES[code],town=town,venue=v or city,
        address=', '.join(filter(None,[street,town])) if street else '',
        distanceMiles=int(miles) if miles is not None else None,
        description=v or street,sourceUrl=link,verifiedOn=today,
        status='cancelled' if cancelled else 'active',startDate=start,
        endDate=end if end!=start else None,startTime=clock,endTime=finish,
        price=0 if free else None,priceLabel='Free' if free else 'See organizer',priceUnit='person',
        notes='',origin=page)

class SameSite(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urlsplit(newurl).scheme != 'https' or domain(req.full_url)!=domain(newurl):
            raise ValueError('redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def domain(url):
    return urlsplit(url).hostname.removeprefix('www.')

def get(url):
    with build_opener(SameSite).open(Request(url,headers={'User-Agent':AGENT}),timeout=9) as stream:
        data=stream.read(4500001)
        if len(data)>4500000:
            raise ValueError('size')
        return data.decode('utf8',errors='replace')

def collect(source, today):
    page = source[-1]
    url = 'https://'+page
    root = 'https://'+page.split('/')[0]
    stats = dict(source=page, state='unavailable', found=0, rejected=0)
    rows=[]
    try:
        rules=RobotFileParser()
        try:
            rules.parse(get(root+'/robots.txt').splitlines())
        except HTTPError as e:
            if e.code not in (404,410):
                raise
            rules.parse([])
        def read(address):
            if not rules.can_fetch(AGENT,address):
                raise PermissionError()
            delay=rules.crawl_delay(AGENT) or 1
            if delay>30:
                raise PermissionError()
            time.sleep(delay)
            return get(address)
        page_text=read(url)
        parser=Schema()
        parser.feed(page_text)
        items=parser.data
        if not items and re.search('tribe-events|the-events-calendar|tribe/events',page_text,re.I):
            try:
                feed=read(root+'/wp-json/tribe/events/v1/events?per_page=40&start_date='+today)
                for entry in json.loads(feed)['events']:
                    try:
                        items.append(tribe(entry))
                    except (TypeError,ValueError,KeyError,AttributeError):
                        stats['rejected']+=1
            except (ValueError,KeyError,TypeError):
                pass
            except HTTPError as e:
                if e.code not in (404,410):
                    raise
        # Some calendars publish schema.org only on linked detail pages.
        if not items:
            links = dict.fromkeys(urljoin(url,h).split('#')[0] for h in parser.links)
            pending=[h for h in links if h.startswith(root+'/') and h!=url and
                     not re.search(r'/(category|tag|page|list|month|calendar)/|[?]',h)]
            for address in pending[:5]:
                try:
                    sub=Schema()
                    sub.feed(read(address))
                    items.extend(sub.data)
                except HTTPError as e:
                    if e.code in (403,429):
                        break
                except (OSError,ValueError):
                    continue
        valid=0
        for item in items[:200]:
            try:
                row=normalize(item,source,today)
                valid+=1
                if row:
                    rows.append(row)
            except (ValueError,TypeError,KeyError,AttributeError,OverflowError):
                stats['rejected']+=1
        stats.update(state='ok' if valid else 'no usable event data',found=len(rows))
    except HTTPError as e:
        stats['state']='HTTP '+str(e.code)
    except PermissionError:
        stats['state']='access restricted'
    except Exception as e:
        stats['state']=type(e).__name__
    return stats,rows

def merge(db, batches, now):
    today=now[:10]
    records=db['records']
    assert db['schemaVersion']==1 and records and len({r['id'] for r in records})==len(records)
    stats=[s for s,_ in batches]
    report=dict(at=now,ok=sum(s['state']=='ok' for s in stats),sources=stats,
                added=0,changed=0,cancelled=0,archived=0)
    report['lastSuccess']=now if report['ok'] else db.get('scan',{}).get('lastSuccess')
    db['scan']=report
    if not report['ok']:
        return db
    by_day={}
    for old in records:
        day=old.get('endDate') or old.get('startDate')
        if day and day<today and old['status']=='active':
            old['status']='archived'
            report['archived']+=1
        if old.get('origin') and old['town']=='Kittery, NH':
            old['town']='Kittery, ME'
            old['address']=old['address'].replace('Kittery, NH','Kittery, ME')
        if old.get('origin') and old.get('distanceMiles') is None:
            old['distanceMiles']=TOWNS.get(old['town'])
        existing=by_day.setdefault(old.get('startDate'),[])
        if old.get('origin') and not old.get('startTime') and any(
                o.get('startTime') and o['sourceUrl']==old['sourceUrl'] and norm(o['title'])==norm(old['title']) for o in existing):
            old['status']='duplicate'
            continue
        existing.append(old)
    for _,batch in batches:
        for r in batch:
            bucket=by_day.setdefault(r['startDate'],[])
            def matches(o):
                if o['id']==r['id']:
                    return True
                if not r.get('startTime') and r['sourceUrl']==o['sourceUrl'] and norm(o['title'])==norm(r['title']):
                    return True
                if o.get('startTime')!=r.get('startTime') or norm(o['town'])!=norm(r['town']):
                    return False
                return (o['sourceUrl']==r['sourceUrl'] and o['sourceUrl'].rstrip('/')!=('https://'+r['origin']).rstrip('/')) or (
                    norm(o['title'])==norm(r['title']) and (norm(o['venue'])==norm(r['venue']) or domain(o['sourceUrl'])==domain(r['sourceUrl'])))
            old=next((o for o in bucket if matches(o)),None)
            if not old:
                if r['status']=='cancelled':
                    continue
                r['addedOn']=today
                records.append(r)
                bucket.append(r)
                report['added']+=1
                continue
            if domain(old['sourceUrl'])!=domain(r['sourceUrl']):
                continue
            before=old.copy()
            if old.get('origin') and (r.get('startTime') or not old.get('startTime')):
                old.update({k:v for k,v in r.items() if k not in ('id','status')})
            old['verifiedOn']=today
            if r['status']=='cancelled' and old['status']=='active':
                old['status']='cancelled'
                report['cancelled']+=1
            if any(before.get(k)!=v for k,v in old.items() if k!='verifiedOn'):
                old['changedOn']=today
                report['changed']+=1
    if report['added'] or report['changed'] or report['archived']:
        db['updatedOn']=today
    assert len(records)==len({r['id'] for r in records})
    return db

def main():
    db=json.loads(DB.read_text())
    now=dt.datetime.now(ET).isoformat(timespec='minutes')
    with futures.ThreadPoolExecutor(max_workers=8) as pool:
        batches=list(pool.map(lambda source:collect(source,now[:10]),sources()))
    merge(db,batches,now)
    tmp=DB.with_suffix('.tmp')
    tmp.write_text(json.dumps(db,indent=2,ensure_ascii=False)+'\n')
    tmp.replace(DB)
    report=db['scan']
    print({k:v for k,v in report.items() if k!='sources'})
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:
            print(f"**{report['ok']} / {len(batches)} calendars readable · {report['added']} added · {report['changed']} changed**\n",file=f)
            for s,_ in batches:
                print(f"- {s['source']} — {s['state']}, {s['found']} in range, {s['rejected']} rejected",file=f)

if __name__=='__main__':
    main()
