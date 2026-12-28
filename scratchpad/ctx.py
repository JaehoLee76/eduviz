import sys,re
F='algolab/labs/0023-algo-deep-greedy-dc-np.html'
L=open(F,encoding='utf-8').read().split('\n')
for a in sys.argv[1:]:
    s,e=map(int,a.split('-'))
    for i in range(s,e+1):
        t=re.sub(r'<b data-v="(\w+)"></b>',r'[\1]',L[i-1]); t=re.sub(r'<[^>]+>','',t)
        print(i,t[:1500])
    print('-----')
