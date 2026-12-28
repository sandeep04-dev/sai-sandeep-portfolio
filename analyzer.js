const el=s=>document.querySelector(s)
const form=el('form'),input=el('input'),statusLine=el('#status'),out=el('section')
function repoName(value){
 const path=value.trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i,'').split(/[?#]/)[0].replace(/\/$/,'').replace(/\.git$/i,'')
 return /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i.test(path)&&!['.','..'].includes(path.split('/')[1])?path:null
}
function metric(label,value){
 const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd')
 dt.textContent=label;dd.textContent=typeof value==='number'?value.toLocaleString('en-US'):value
 item.append(dt,dd);el('dl').append(item)
}
function dateString(value){
 return value?new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'No pushes'
}
async function analyze(event){
 event.preventDefault()
 const name=repoName(input.value)
 out.hidden=true
 if(!name){statusLine.textContent='Enter a GitHub repository, for example facebook/react.';return}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000)
 const request=url=>fetch('https://api.github.com/'+url,{signal:controller.signal,credentials:'omit'})
 el('#submit').disabled=el('.example').disabled=true
 statusLine.textContent='Reading public activity from GitHub…'
 try{
  const response=await request('repos/'+name)
  if(!response.ok){
   statusLine.textContent=response.status===404?'Repository not found. Check the spelling and make sure it’s public.':[403,429].includes(response.status)?'GitHub limited this request. Please try again later.':'GitHub could not load this repository. Try again later.'
   return
  }
  const repo=await response.json()
  el('h2').textContent=repo.full_name
  el('#source').href='https://github.com/'+repo.full_name
  el('#summary').textContent=repo.description||''
  el('dl').replaceChildren()
  metric('Stars',repo.stargazers_count);metric('Forks',repo.forks_count);metric('Last push',dateString(repo.pushed_at))
  const results=await Promise.allSettled([
   request('repos/'+name+'/contributors?per_page=1').then(async r=>{
    if(r.status===204)return 0
    if(!r.ok)throw Error()
    const links=r.headers.get('Link')||'',last=links.match(/[?&]page=(\d+)>; rel="last"/)
    if(last)return Number(last[1])
    if(links)throw Error()
    return (await r.json()).length
   }),
   request('search/issues?q='+encodeURIComponent('repo:'+repo.full_name+' is:issue is:open')+'&per_page=1').then(async r=>{
    if(!r.ok)throw Error()
    const data=await r.json()
    if(data.incomplete_results)throw Error()
    return data.total_count
   })
  ])
  metric('Contributors',results[0].value??'Unavailable')
  if(results[1].value!=null)metric('Open issues',results[1].value)
  else metric('Open issues + PRs',repo.open_issues_count)
  metric('Repository',repo.archived?'Archived':repo.fork?'Fork':'Original')
  el('#recent').textContent=(repo.language?'Main language is '+repo.language+'. ':'')+'Default branch is '+repo.default_branch+'.'
  statusLine.textContent=results.some(r=>r.status==='rejected')?'GitHub returned partial data. Showing the available metrics.':''
  out.hidden=false
 }catch(e){statusLine.textContent=e.name==='AbortError'?'GitHub took too long to respond. Try again.':'Could not connect to GitHub. Check your connection or open this page outside the preview.'}
 finally{clearTimeout(timer);el('#submit').disabled=el('.example').disabled=false}
}
form.addEventListener('submit',analyze)
el('.example').onclick=()=>{input.value='facebook/react';form.requestSubmit()}
