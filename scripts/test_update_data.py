import unittest
from update_data import annual, numeric, covid, COUNTRIES
class Normalization(unittest.TestCase):
    def test_missing_not_zero(self):
        self.assertIsNone(numeric('')); self.assertIsNone(numeric(None)); self.assertEqual(numeric('0'),0)
    def test_dimension_and_duplicate(self):
        rows=[dict(SpatialDim=i,SpatialDimType='COUNTRY',TimeDimType='YEAR',TimeDim=2020,Dim1='SEX_BTSX',Dim2='AGEGROUP_YEARS18-PLUS',Dim3=None,NumericValue=2,Low=1,High=3) for i,_,_ in COUNTRIES]
        self.assertEqual(annual(rows,True)['ITA'][0]['value'],2)
        extra={**rows[0],'Dim2':'AGEGROUP_YEARS30-PLUS','NumericValue':999}
        self.assertEqual(annual(rows+[extra],True)['ITA'][0]['value'],2)
        with self.assertRaises(ValueError): annual(rows+[rows[0]],True)
        with self.assertRaises(ValueError): annual(rows,False)
    def test_csv_aggregation_and_null(self):
        header='Province/State,Country/Region,Lat,Long,1/22/20,1/23/20\n'
        rows=''.join(f'Nord,{name},0,0,1,\nSud,{name},0,0,2,0\n' for _,_,name in COUNTRIES)
        dates,data=covid(header+rows)
        self.assertEqual(dates,['2020-01-22','2020-01-23']);self.assertEqual(data['ITA'],[3,None])
        with self.assertRaises(ValueError): covid(header)
