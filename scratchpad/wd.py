import difflib,re
L=open('scratchpad/d23.txt',encoding='utf-8').read().split('\n')
i=0;minus=[];plus=[];hunk=''
def flush():
    global minus,plus
    a='\n'.join(minus);b='\n'.join(plus)
    if a or b:
        print('==',hunk)
        sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
        for op,i1,i2,j1,j2 in sm.get_opcodes():
            if op!='equal':
                print(f' [{op}] -«{a[max(0,i1-60):i2+20][:600]}»\n        +«{b[max(0,j1-60):j2+20][:900]}»')
    minus=[];plus=[]
for l in L:
    if l.startswith('@@'): flush(); hunk=l[:40]
    elif l.startswith('-') and not l.startswith('---'): minus.append(l[1:])
    elif l.startswith('+') and not l.startswith('+++'): plus.append(l[1:])
flush()
