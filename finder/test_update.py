import copy, json, unittest
from unittest.mock import patch
import update as u

class Test(unittest.TestCase):
    def setUp(self):
        self.src=u.sources()[0]
        self.day='2027-01-01'
        self.item=dict(name='Watercolour class',startDate='2027-01-07T15:00:00Z',
                       location=dict(name='Gallery'),url='/event/example',isAccessibleForFree=True)
        self.db=dict(schemaVersion=1,records=[dict(id='editorial',title='Dinner',status='active',startDate=None)])
    def row(self,**kw):
        return u.normalize(dict(self.item,**kw),self.src,self.day)
    def scan(self,*rows):
        return u.merge(self.db,[({'state':'ok'},rows)],self.day+'T04:00-05:00')
    def test_sources(self):
        sources=u.sources()
        self.assertGreaterEqual(len(set(s[-1] for s in sources)),100)
        for _,miles,code,page in sources:
            self.assertIn(code,u.CATEGORIES)
            self.assertGreaterEqual(int(miles),0)
            self.assertTrue(u.domain('https://'+page))
    def test_local(self):
        self.assertEqual(self.row()['startTime'],'10:00')
        self.assertEqual(self.row()['price'],0)
        self.assertEqual(u.timestamp('2027-07-01T15:00:00Z')[1],'11:00')
        self.assertIsNone(self.row(startDate='2027-01-07')['startTime'])
        self.assertRaises(ValueError,self.row,url='javascript:bad')
        self.assertRaises(ValueError,self.row,startDate='invalid')
    def test_merge(self):
        self.scan(self.row(),self.row(),self.row(startDate='2027-01-07T17:00:00Z'))
        self.assertEqual(len(self.db['records']),3)
        self.scan(self.row(startDate='2027-01-07'))
        self.assertEqual(len(self.db['records']),3)
        key=self.db['records'][1]['id']
        self.scan(self.row(name='Updated class'))
        self.assertEqual(self.db['records'][1]['id'],key)
        self.scan(self.row(eventStatus='https://schema.org/EventCancelled'))
        self.assertEqual(self.db['records'][1]['status'],'cancelled')
        self.assertEqual(self.db['records'][2]['status'],'active')
        self.day='2027-01-08'
        self.scan()
        self.assertEqual(self.db['records'][2]['status'],'archived')
        self.assertEqual(self.db['records'][0]['status'],'active')
    def test_outage(self):
        original=json.loads(u.DB.read_text())
        result=u.merge(copy.deepcopy(original),[({'state':'timeout'},[])],'2029-01-01')
        self.assertEqual(original['records'],result['records'])
        self.assertEqual(original['updatedOn'],result['updatedOn'])
    @patch('update.time.sleep')
    @patch('update.get')
    def test_extract(self,get,sleep):
        get.side_effect=['','<script type="application/ld+json">'+json.dumps({'@graph':[dict(self.item,**{'@type':'Event'})]})+'</script>']
        self.assertEqual(len(u.collect(self.src,self.day)[1]),1)
        get.side_effect=['User-agent: *\nDisallow: /']
        self.assertEqual(u.collect(self.src,self.day)[0]['state'],'access restricted')
        get.side_effect=['','tribe-events',json.dumps({'events':[dict(title='Market',url='/market',start_date='2027-01-15 10:00:00',venue={'venue':'Market'})]})]
        self.assertEqual(len(u.collect(self.src,self.day)[1]),1)
