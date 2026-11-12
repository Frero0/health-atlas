"""Official snapshots. Python 3 stdlib only; --input-dir replays downloaded originals."""
import argparse, csv, hashlib, io, json, subprocess, tempfile
from pathlib import Path
from datetime import datetime, timezone
COUNTRIES = [('ITA','Italia','Italy'),('FRA','Francia','France'),('DEU','Germania','Germany'),('ESP','Spagna','Spain'),('PRT','Portogallo','Portugal'),('SWE','Svezia','Sweden'),('USA','Stati Uniti','US'),('BRA','Brasile','Brazil'),('CAN','Canada','Canada'),('ZAF','Sudafrica','South Africa'),('JPN','Giappone','Japan'),('AUS','Australia','Australia')]
ROOT = 'https://raw.githubusercontent.com/CSSEGISandData/COVID-19/master/csse_covid_19_data/csse_covid_19_time_series/'
URLS = {**{k:ROOT+'time_series_covid19_'+k+'_global.csv' for k in ['confirmed','deaths']},'diabetes-all':'https://ghoapi.azureedge.net/api/NCD_DIABETES_PREVALENCE_AGESTD?$filter=Dim1%20eq%20%27SEX_BTSX%27','tb-all':'https://ghoapi.azureedge.net/api/MDG_0000000020'}
def numeric(v):
    if v is None or v == '': return None
    n=float(v)
    if not __import__('math').isfinite(n): raise ValueError('Non-finite observation')
    return int(n) if n.is_integer() else n

def covid(text):
    rows=list(csv.reader(io.StringIO(text))); header=rows.pop(0)
    if header[:2]!=['Province/State','Country/Region']: raise ValueError('CSV schema changed')
    dates=[datetime.strptime(x,'%m/%d/%y').date().isoformat() for x in header[4:]]
    result={}
    for iso,_,name in COUNTRIES:
        parts=[r[4:] for r in rows if r[1]==name]
        if not parts or any(len(p)!=len(dates) for p in parts): raise ValueError('Missing country / truncated CSV: '+iso)
        result[iso]=[None if any(p[i]=='' for p in parts) else sum(numeric(p[i]) for p in parts) for i in range(len(dates))]
    return dates,result

def annual(rows, diabetes):
    result={iso:[] for iso,_,_ in COUNTRIES}
    for r in rows:
        if r['SpatialDim'] not in result: continue
        if r['SpatialDimType']!='COUNTRY' or r['TimeDimType']!='YEAR': raise ValueError('Unexpected dimensions')
        if diabetes:
            if r['Dim1']!='SEX_BTSX' or r['Dim2']!='AGEGROUP_YEARS18-PLUS': continue
            if r['Dim3'] is not None: raise ValueError('Unexpected dimension')
        elif any(r[k] is not None for k in ['Dim1','Dim2','Dim3']): raise ValueError('Unexpected TB dimensions')
        result[r['SpatialDim']].append({'date':str(r['TimeDim']),'value':numeric(r['NumericValue']),'low':numeric(r['Low']),'high':numeric(r['High'])})
    for iso,points in result.items():
        points.sort(key=lambda x:x['date'])
        if not points or len({p['date'] for p in points})!=len(points): raise ValueError('Missing or duplicate years: '+iso)
    return result

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('--input-dir',type=Path); args=parser.parse_args()
    output=Path(__file__).resolve().parents[1]/'public/data'; output.mkdir(exist_ok=True)
    acquired=datetime.now(timezone.utc).date().isoformat(); raw={}; provenance=[]
    with tempfile.TemporaryDirectory() as folder:
        for key,url in URLS.items():
            filename='health-'+key+('.csv' if key in ['confirmed','deaths'] else '.json')
            path=(args.input_dir or Path(folder))/filename
            if not args.input_dir:
                subprocess.run(['curl','-fL','--retry','2','--max-time','120',url,'-o',str(path)],check=True)
            content=path.read_bytes(); raw[key]=content.decode('utf-8-sig')
            if filename.endswith('.json') and '@odata.nextLink' in json.loads(raw[key]): raise ValueError('Paginated source: extend downloader before updating')
            provenance.append({'url':url,'sha256':hashlib.sha256(content).hexdigest(),'file':filename})
    dates,cases=covid(raw['confirmed']); dates2,deaths=covid(raw['deaths'])
    if dates!=dates2: raise ValueError('Unaligned COVID dates')
    datasets={'covid':{'dates':dates,'cases':cases,'deaths':deaths},'diabetes':annual(json.loads(raw['diabetes-all'])['value'],True),'tb':annual(json.loads(raw['tb-all'])['value'],False)}
    for name,data in datasets.items():
        (output/(name+'.json')).write_text(json.dumps(data,separators=(',',':'))+'\n')
    manifest={'acquired':acquired,'countries':[{'id':i,'name':n,'jhu':j,'kind':'Paese'} for i,n,j in COUNTRIES],'sources':provenance,'periods':{'covid':[dates[0],dates[-1]],**{name:[min(p['date'] for ps in datasets[name].values() for p in ps),max(p['date'] for ps in datasets[name].values() for p in ps)] for name in ['diabetes','tb']}}}
    (output/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    (output.parents[1]/'src/catalog.json').write_text(json.dumps({k:manifest[k] for k in ['countries','periods']},ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(manifest['periods']), 'Acquired:',acquired)
if __name__=='__main__': main()
