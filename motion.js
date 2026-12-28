const $=s=>document.querySelector(s),btn=$('.toggle');
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})}clock();setInterval(clock,10000)
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function state(){
 document.body.classList.toggle('off',paused);
 btn.title=paused?'Play motion':'Pause motion';btn.setAttribute('aria-label',btn.title)
 btn.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="'+(paused?'M4 2L14 8 4 14Z':'M4 2H7V14H4ZM9 2H12V14H9Z')+'"/></svg>'
}
btn.onclick=()=>{paused=!paused;state()};state();
const stack=$('.stack')
stack.innerHTML=stack.textContent.split('|').map(skill=>'<span>'+skill+'</span>').join('')
const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('enter');reveal.unobserve(entry.target)}
},{threshold:.1})
document.querySelectorAll('article,.line,section h2').forEach(el=>reveal.observe(el))
const cases=[
 ['I was charged twice for my order.','High priority','Check for duplicate payments before issuing a refund.'],
 ['How do I change my profile photo?','Low priority','Open account settings and select a new profile image.'],
 ['My delivery is a day late.','Medium priority','Check the latest tracking update and confirm the delivery date.']
]
let current=0
$('.message').setAttribute('aria-live','polite')
$('#next').onclick=()=>{
 current=(current+1)%cases.length
 ;['.message','.priority','.suggest'].forEach((selector,i)=>{
 const el=$(selector);el.textContent=cases[current][i];el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')
 })
}
const series=[[2,5,3,7,4,2,5],[1,0,3,2,1,2,0],[1,3,2,1,0,5,1]]
$('.bars').innerHTML='<i></i>'.repeat(7)
$('.metric').setAttribute('aria-live','polite')
const tabs=document.querySelectorAll('.tabs button')
tabs.forEach((tab,i)=>tab.onclick=()=>{
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)))
 $('.metric').textContent=series[i].reduce((a,b)=>a+b)+' '+tab.textContent.toLowerCase()+' this week'
 document.querySelectorAll('.bars i').forEach((bar,j)=>bar.style.height=series[i][j]*14+'%')
})
tabs[0].click()
const notice=$('aside')
$('aside button').onclick=()=>notice.hidden=true
let timer
document.querySelectorAll('a[download]').forEach(link=>link.onclick=event=>{
 notice.hidden=false
 clearTimeout(timer)
 timer=setTimeout(()=>notice.hidden=true,16000)
 if(!window.resumeData || !URL.createObjectURL)return
 const bytes=Uint8Array.from(atob(window.resumeData),c=>c.charCodeAt(0))
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 const save=document.createElement('a')
 save.href=url
 save.download='Sai-Sandeep-Resume.pdf'
 document.body.appendChild(save)
 save.click()
 event.preventDefault()
 save.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
})
