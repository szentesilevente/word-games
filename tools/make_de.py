"""Builds the German data: src/de/allowed.txt and src/de/dictionary.tsv.
Input: src/de/{answers,shorts,weave}.txt (written for this game) and the CC0 word list
https://github.com/enz/german-wordlist. Inflected forms come from the irregular forms in shorts.txt
and from the simple rules below; a rule-made form counts only if the word list has it.
Usage: python3 make_de.py path/to/german-wordlist/words [report]
The dictionary columns are: word, short meaning, base word if inflected, correct spelling with article."""
import os,re,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','de')
read=lambda f:open(os.path.join(D,f),encoding='utf-8').read().strip().split('\n')
bare=lambda h:re.sub('^(der|die|das) ','',h)
key=lambda h:bare(h).replace('ß','ss').lower()      # the games play ß as ss
words={}
for w in open(sys.argv[1],encoding='utf-8'): words.setdefault(key(w.strip()),w.strip())
five=sorted(w for w in words if re.fullmatch('[a-zäöü]{5}',w))
base,forms={},{}
answers=[l.split(':',1) for l in read('answers.txt')]
for h,m in answers: base.setdefault(key(h),(h,m))
for l in read('shorts.txt'):
    h,m=l.split(':',1);m,_,f=m.partition('|');k=key(h);base.setdefault(k,(h,m))
    for x in f.split(',') if f else []: forms.setdefault(x,k)
for l in read('weave.txt'):
    for x in l.split('|',1)[1].replace('|',';').split(';'):
        h,m=x.split('=');base.setdefault(key(h),(h,m))
# Pairs the rules get wrong, found by comparing them with the lemmatizer simplemma and removed.
SKIP=set(open(os.path.join(D,'not-forms.txt'),encoding='utf-8').read().split()) if os.path.exists(os.path.join(D,'not-forms.txt')) else set()
PLAIN=set('auch dass aber nach noch wenn oder mehr sehr hier doch also denn ohne weil beim zwei seit dort drei dazu etwa fast vier eben bald oben raus wann gern zehn acht drauf dran neun runter fünf sechs zwölf statt schon durch über hinter immer meist ganz selbst'.split())-{'ganz'}
umlaut=lambda w:re.sub('(au|a|o|u)(?=[^aou]*$)',lambda m:{'au':'äu','a':'ä','o':'ö','u':'ü'}[m[0]],w)
def rules(k,h):
    noun=h!=bare(h)
    if noun:
        for s in(('n','en','e') if h.startswith('die ') else ('n','en','e','s','es')): yield k+s,'N'
        u=umlaut(k)
        if u!=k and not h.startswith('die ') or len(k)<6:
            for s in('','e','en','n'): yield u+s,'N'
    elif k.endswith('en') and len(k)>4:
        r=k[:-2]
        for s in('e','t','st','te','ten','et','ete'): yield r+s,'V'
        yield 'ge'+r+'t','V'
    elif len(k)>3 and h not in PLAIN:
        for s in('e','en','er','es','em','ere','ste'): yield k+s,'A'
for k,(h,m) in list(base.items()):
    for f,t in rules(k,h):
        if f in words and f!=k and f not in base and f+'>'+k not in SKIP:
            noun=words[f][0].isupper()
            if t=='N' and noun or t!='N' and not noun: forms.setdefault(f,k)
rows=[(k,m,'',h if h!=k else '') for k,(h,m) in base.items()]
rows+=[(f,'',b,'') for f,b in forms.items() if f not in base]
for r in rows: assert '\t' not in ''.join(r)
open(os.path.join(D,'dictionary.tsv'),'w',encoding='utf-8').write('\n'.join('\t'.join(r) for r in sorted(rows))+'\n')
open(os.path.join(D,'allowed.txt'),'w',encoding='utf-8').write('\n'.join(five)+'\n')
have={r[0] for r in rows};print('answers',len(answers),'guesses',len(five),'dictionary',len(rows),'guesses with a meaning',sum(w in have for w in five))
