// Copy only a verified static Vite build into a dedicated Pages checkout.
// Never stage source, local saves, books, or an enclosing project directory.
import {readdirSync,statSync,copyFileSync,readFileSync,existsSync,mkdirSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const target=resolve(process.argv[2]??'.')
const git=(...args)=>execFileSync('git',['-C',target,...args],{encoding:'utf8'}).trim()
assert.notEqual(target,resolve('.'))
assert.equal(git('rev-parse','--show-toplevel'),target)
assert.equal(git('branch','--show-current'),'gh-pages')
assert.equal(git('status','--porcelain'),'')
const content=readdirSync('dist',{recursive:true}).filter(f=>statSync(join('dist',f)).isFile()).sort()
const known=/^(index\.html|THIRD_PARTY\.txt|\.nojekyll|art\/(crest\.svg|(court|festival|gallery|kingdom|medieval|modern|medieval-b|modern-b|office|players|rivals|skyline|study|woods|wordmark)\.webp)|assets\/[A-Za-z0-9_-]+\.(woff2|js|css))$/
assert.ok(content.includes('index.html')&&content.includes('.nojekyll')&&content.includes('THIRD_PARTY.txt'))
assert.ok(content.some(f=>f.startsWith('assets/worker-')))
for(const f of content){
  assert.match(f,known)
  const data=readFileSync(join('dist',f))
  assert.doesNotMatch(data.toString('utf8'),/\/home\/|books_comedy|\.epub|file:\/\/\/|\/tmp\/|github_pat_|ghp_|@users\.noreply\.github\.com/i)
}
const removed=git('ls-files').split('\n').filter(f=>!content.includes(f))
for(const f of removed)assert.match(f,/^assets\/[A-Za-z0-9_-]+\.(woff2|js|css)$/)
if(removed.length) git('rm','--',...removed)
for(const file of content){
  const to=join(target,file)
  if(!existsSync(dirname(to)))mkdirSync(dirname(to),{recursive:true})
  copyFileSync(join('dist',file),to)
}
git('add','--',...content)
assert.deepEqual(git('ls-files').split('\n').sort(),content)
console.log(git('diff','--cached','--stat'))
