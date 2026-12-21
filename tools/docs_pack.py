R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('AMELIO_FEATURE_STATUS.md',lambda s:s+"\n| Start here page + tool directory | Prototype | #/start; see docs/PHASE_LOG.md for the 13-phase map |\n")
rw('src/pages/Status.tsx',lambda s:s.replace("  ['Home: plain","  ['Start here page (what is Atlas, tool directory, terms)','Prototype','13-phase map in docs/PHASE_LOG.md'],\n  ['Home: plain",1))
rw('docs/USABILITY_TEST_REPORT.md',lambda s:s+"\n## Start here\n/start renders 4 areas, 13 tool rows, 9 terms; all links point to existing routes; nav regrouped (Effects and Illusion moved under Create, Discover keeps gallery and assets); 7 routes opened afterwards still render. Not checked: mobile layout of the table.\n")
