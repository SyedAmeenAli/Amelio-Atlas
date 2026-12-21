import zipfile,os
R='C:/amelio_atlas/'
def z(out,root,skip,prefix):
    if os.path.exists(out):os.remove(out)
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as f:
        for d,ds,fs in os.walk(root):
            ds[:]=[x for x in ds if os.path.relpath(os.path.join(d,x),root).replace('\\','/') not in skip and x not in('node_modules','.git','dist','.exp')]
            for n in fs:
                if n.endswith(('.zip','.log')):continue
                p=os.path.join(d,n);f.write(p,prefix+'/'+os.path.relpath(p,root).replace('\\','/'))
    print(out,round(os.path.getsize(out)/1e6,1),'MB')
z(R+'AMELIO_ATLAS_source.zip',R,{'public/source'},'amelio_atlas')
z(R+'AMELIO_ATLAS_prototype_site.zip',R+'dist',set(),'AMELIO_ATLAS_site')
