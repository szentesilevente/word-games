"""Builds src/dictionary.tsv from the Vonyo-Nemeth English-Hungarian dictionary (GPLv2).
Usage: pip install lemminflect; python3 make_dictionary.py path/to/eng-hu.txt
Source: https://github.com/bAndie91/dict-vonyo-nemeth-qed
Columns: word, short meaning, base word (for inflected forms), full entry (senses split by ';;')."""
import re,sys,os
from lemminflect import getLemma
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')
raw={};key=None
for line in open(sys.argv[1],encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.startswith('\t'): key=line;continue
    for h in (key or '').split(','):
        h=re.sub('^to ','',h.strip())
        if re.fullmatch('[a-z]{2,12}',h): raw.setdefault(h,[]).append(line.strip())
def senses(word):
    out=[];seen=set()
    for e in raw.get(word,[]):
        for s in re.split(r'(?<!\d),\s*(?![^()]*\))',e):      # commas in parentheses don't split
            s=' '.join(re.sub("''|[\x80-\x9f]",'',s).split())
            if s and s.lower() not in seen: seen.add(s.lower());out.append(s)
    return out
def read(name): return dict(l.rstrip('\n').split(':',1) for l in open(os.path.join(SRC,name),encoding='utf-8') if l.strip())
answers=read('answers.txt')
theme={}                                                # Word Weave: clue|spangram=meaning|word=meaning;...
for l in open(os.path.join(SRC,'weave.txt'),encoding='utf-8'):
    for x in l.strip().split('|',1)[1].replace('|',';').split(';'): theme.setdefault(*x.split('='))
shorts={**theme,**read('shorts.txt'),**answers}
def auto(s):                                            # rare words: the first senses that fit
    out=[]
    for x in s:
        if out and len(', '.join(out+[x]))>40 or len(out)==3: break
        out.append(x)
    return ', '.join(out)
def base(w):
    c=[b for pos in('VERB','NOUN','ADJ') for b in getLemma(w,upos=pos,lemmatize_oov=False) if b!=w and b in raw]
    if w.endswith('ed'): c+=[b for b in(w[:-1],w[:-2]) if c and b in raw]
    return max(c,key=lambda b:len(os.path.commonprefix([w,b]))) if c else ''
allowed=[l.strip() for l in open(os.path.join(SRC,'allowed.txt'))]
allowed+=[l.strip() for l in open(os.path.join(SRC,'weave-words.txt'))]
rows={};need=set();autos=[]
for w in sorted(set(allowed)|set(answers)|set(theme)):
    full=senses(w);b='' if w in shorts else base(w)
    if b: rows[w]=('',b,full);need.add(b)
    elif full or w in shorts:
        rows[w]=(shorts.get(w) or auto(full),'',full)
        if w not in shorts: autos.append(w)
for b in need:
    if b not in rows or rows[b][1]:
        rows[b]=(shorts.get(b) or auto(senses(b)),'',senses(b))
        if b not in shorts: autos.append(b)
with open(os.path.join(SRC,'dictionary.tsv'),'w',encoding='utf-8') as f:
    for w in sorted(rows): s,b,full=rows[w];f.write('\t'.join([w,s,b,';;'.join(full)])+'\n')
open('/tmp/autos.txt','w').write('\n'.join(autos)) if '--autos' in sys.argv else None
print('answers',len(answers),'rows',len(rows),'five-letter',sum(len(w)==5 for w in rows),'inflected',sum(bool(r[1]) for r in rows.values()),'auto short',len(autos))
