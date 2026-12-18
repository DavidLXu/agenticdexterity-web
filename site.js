'use strict'

const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const url = new URL(location.href)
let chinese = url.searchParams.has('lang') ? url.searchParams.get('lang') === 'zh' : navigator.language.startsWith('zh')
const tr = (en, zh) => chinese ? zh : en
const phrases = $$('[data-zh], [data-alt], [data-label]').map(el => {
  const attr = el.dataset.alt ? 'alt' : el.dataset.label ? 'aria-label' : ''
  return { el, attr, original: attr ? el.getAttribute(attr) : el.textContent,
    translated: el.dataset.zh || el.dataset.alt || el.dataset.label }
})

const trialText = {
  carry_dutch_oven: [
    'Carry a pot', '双手搬锅',
    $('#revision').textContent, $('#revision').dataset.zh
  ],
  lift_carton: [
    'Lift a carton', '双手搬纸箱',
    'The first attempt touched the carton but never supported it with both hands above the required height. By attempt three, both hands supported the lift for 2.92 seconds, above the 0.50 second minimum.',
    '第一次虽然碰到了纸箱，但没有在规定高度以上形成双手支撑。第三次双手支撑抬升持续 2.92 秒，超过了 0.50 秒的门槛。'
  ],
  insert_pen: [
    'Insert a pen', '插笔入筒',
    'On attempt three the hand came back too close to the holder. Keeping the hand at its retreat position raised final clearance from 26.67 to 116.96 mm, above the required 80 mm.',
    '第三次插笔后，手在回位时又靠近了笔筒。第四次让手停在撤回位置，最终净距从 26.67 毫米增至 116.96 毫米，超过了 80 毫米的门槛。'
  ],
  stack_blocks: [
    'Stack blocks', '叠积木',
    'The hand clipped the tower on its way back in attempt four. The fifth controller stopped after withdrawing. The top piece settled just 5.04 mm from its horizontal target.',
    '第四次撤手后，手在回位途中碰到了刚搭好的塔。第五次控制器在撤手后停住，顶层积木最终的水平误差为 5.04 毫米。'
  ],
  hammer: [
    'Hammer a nail', '锤击敲钉',
    'The last controller stayed within joint speed limits but lost the handle. The hammer never struck the nail. Nail travel was 0 mm, and both the task and contact checks failed.',
    '最后一次的关节指令速度符合要求，但手没能握住锤柄。锤头没有击中钉子，钉子位移为 0 毫米，任务和接触检查均未通过。'
  ]
}

const budgetNames = {
  arrange_condiments: ['Arrange condiments', '调料瓶归位'],
  coffee_handle_turn: ['Turn coffee handle', '转咖啡机手柄'],
  cup_hang: ['Hang a cup', '挂杯'],
  fold_glasses: ['Fold glasses', '折叠眼镜'],
  lift_bucket: ['Lift a bucket', '提桶'],
  open_stapler: ['Open and close a stapler', '开合订书机'],
  pour_can: ['Pour from a can', '罐头倾倒'],
  tray_carry: ['Carry a tray', '端托盘'],
  chopsticks_transfer: ['Use chopsticks', '筷子夹取'],
  dj_turntable: ['Operate turntables', '双手打碟'],
  fold_phone: ['Unfold a phone', '展开手机'],
  folder_store_pen: ['Store a pen', '收纳笔'],
  install_dimm: ['Install memory', '安装内存条'],
  install_dimm_power_on: ['Install memory and boot', '安装内存并开机'],
  install_rtx5090: ['Install memory and GPU', '安装内存和显卡'],
  kettle_pour: ['Pour from a kettle', '茶壶倒水']
}
const video = $('#replay')
const seek = $('#seek')
let study, animation
let current = 'carry_dutch_oven'
let budgetIndex = 5

function translate() {
  document.documentElement.lang = tr('en', 'zh-CN')
  for (const { el, attr, original, translated } of phrases) {
    const text = tr(original, translated)
    if (attr) el.setAttribute(attr, text)
    else el.textContent = text
  }
  if (study) {
    renderTasks()
    renderBudget()
    renderPolicies()
    updateFrame()
  }
}
$('#language').addEventListener('click', () => {
  chinese = !chinese
  const next = new URL(location.href)
  next.searchParams.set('lang', tr('en', 'zh'))
  history.replaceState(null, '', next)
  translate()
})

function setMenu(open) {
  $('#navigation').classList.toggle('open', open)
  $('#menu').setAttribute('aria-expanded', String(open))
}
$('#menu').onclick = () => setMenu(!$('#navigation').classList.contains('open'))
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#navigation').classList.contains('open')) {
    setMenu(false)
    $('#menu').focus()
  }
})

const scenes = $$('.scene')
let figure = 0
for (const button of $$('[data-step]')) {
  button.onclick = () => {
    scenes[figure].classList.remove('active')
    figure = (figure + Number(button.dataset.step) + scenes.length) % scenes.length
    scenes[figure].classList.add('active')
    $('#figure-label b').textContent = String(figure+1).padStart(2, '0')
  }
}

function play() {
  video.play().catch(() => { /* Native controls remain available if autoplay is restricted. */ })
}
$('#watch').onclick = play

function renderTasks() {
  const tasks = $('#tasks')
  tasks.replaceChildren()
  for (const [key, data] of Object.entries(study.trials)) {
    const button = document.createElement('button')
    const [en, zh] = trialText[key]
    const status = data.passed ? tr('Passed','通过') : tr('Failed','未通过')
    const attempt = tr('Attempt '+data.attempt,'第 '+data.attempt+' 次')
    button.type = 'button'
    button.className = 'task'
    button.dataset.task = key
    button.setAttribute('aria-label', [tr(en,zh),attempt,status].join(' · '))
    button.innerHTML = '<img alt="" src="media/'+key+'.jpg">' +
      '<span><b>'+tr(en,zh)+'</b><small>'+attempt+' · '+(data.frames/study.fps).toFixed(2)+' s</small></span>' +
      '<svg class="ico '+(data.passed ? 'pass' : 'fail')+'" aria-hidden="true" viewBox="0 0 24 24"><title>'+status+'</title>' +
      '<circle cx="12" cy="12" r="9"/><path d="'+(data.passed ? 'M8 12l3 3 5-6' : 'M9 9l6 6m0-6-6 6')+'"/></svg>'
    button.onclick = () => {
      if (current !== key) {
        video.pause()
        current = key
        video.removeAttribute('poster')
        video.src = 'media/'+key+'.mp4'
        video.load()
        updateTask()
        renderTrace()
      } else {
        video.currentTime = 0
      }
      if (tasks.scrollWidth > tasks.clientWidth) {
        tasks.scrollLeft = button.offsetLeft - tasks.firstElementChild.offsetLeft - (tasks.clientWidth-button.offsetWidth)/2
      }
      play()
    }
    tasks.append(button)
  }
  updateTask()
}
function updateTask() {
  for (const b of $$('.task')) b.setAttribute('aria-pressed', String(b.dataset.task === current))
  const [en, zh, story, detail] = trialText[current]
  video.setAttribute('aria-label', tr(en,zh))
  $('#revision').textContent = tr(story,detail)
}

function renderTrace() {
  const { frames, contact, peak_joint_command_rad_s: speed } = study.trials[current]
  seek.max = frames-1
  const peak = Math.max(...speed)
  const line = speed.map((s,i) => (1000*i/(frames-1)).toFixed(2)+','+(59-56*s/peak).toFixed(2)).join(' ')
  $('#curve').innerHTML = '<polygon points="0,60 '+line+' 1000,60" fill="#d9e5fb"/>' +
    '<polyline points="'+line+'" fill="none" stroke="#344b73" stroke-width="1.25" vector-effect="non-scaling-stroke"/>'
  const track = $('#track')
  track.replaceChildren()
  for (const match of contact.matchAll(/1+|2+/g)) {
    const span = document.createElement('i')
    if (match[0][0] === '2') span.className = 'moving'
    span.style.left = (match.index / frames)*100+'%'
    span.style.width = (match[0].length / frames)*100+'%'
    track.append(span)
  }
  $('.trace').hidden = false
  updateFrame(0)
}

function updateFrame(requested) {
  if (!study) return
  const trial = study.trials[current]
  const frame = Math.min(trial.frames-1, requested ?? Math.floor(video.currentTime*study.fps + 0.0001))
  const speed = trial.peak_joint_command_rad_s[frame]
  const state = [tr('No contact','未接触'),tr('Contact','接触'),tr('Moving in contact','接触且物体运动')][trial.contact[frame]]
  const seconds = (frame/study.fps).toFixed(2)+' s'
  const speedText = speed === null ? '—' : speed.toFixed(2)+' rad/s'
  seek.value = frame
  seek.setAttribute('aria-valuetext', [seconds,state,speedText].join(' · '))
  $('.plot').style.setProperty('--position', (100*frame/(trial.frames-1))+'%')
  $('#clock').textContent = seconds
  $('#speed').textContent = speedText
}
function tick() {
  updateFrame()
  if (!video.paused && !video.ended) animation = requestAnimationFrame(tick)
}
video.addEventListener('play', () => { cancelAnimationFrame(animation); tick() })
video.addEventListener('pause', () => { cancelAnimationFrame(animation); updateFrame() })
video.addEventListener('seeked', () => updateFrame())
seek.oninput = () => {
  video.pause()
  const frame = Number(seek.value)
  video.currentTime = frame / study.fps
  updateFrame(frame)
}

function showBudget(index) {
  budgetIndex = index
  const r = study.budget[index]
  const name = tr(...budgetNames[r.task])
  const status = r.passed ? tr('Passed', '通过') : tr('Budget limit', '预算不足')
  const count = tr(r.attempts+' attempts', r.attempts+' 次提交')
  $('#budget-detail').innerHTML = name+'<span>'+count+' · '+status+'</span>'
  for (const [i, b] of $$('#budget-chart button').entries()) {
    b.setAttribute('aria-pressed', String(index===i))
  }
}
function renderBudget() {
  const chart = $('#budget-chart')
  chart.replaceChildren()
  study.budget.forEach((r, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.style.setProperty('--size', (r.attempts * 10)+'%')
    button.classList.toggle('solved',r.passed)
    button.textContent = r.attempts
    button.setAttribute('aria-label', tr(...budgetNames[r.task])+' · '+r.attempts)
    button.onclick = button.onfocus = button.onmouseenter = () => showBudget(i)
    chart.append(button)
  })
  showBudget(budgetIndex)
}

function renderPolicies() {
  const task = $('#policy-task').value
  const chart = $('#policy-chart')
  chart.replaceChildren()
  const models = ['ACT', tr('Diffusion Policy', '扩散策略'), 'π₀.₅']
  models.forEach((model,i) => {
    const row = document.createElement('div')
    row.className = 'policy-row'
    const bars = ['Teleoperated', 'Generated'].map(method => {
      const p = study.policy[method][task][i]
      return '<div class="rail"><div class="'+(method === 'Teleoperated' ? 'gray' : '')+'" style="width:'+p+'%"></div><span>'+p+'%</span></div>'
    })
    row.innerHTML = '<span>'+model+'</span><div>'+bars.join('')+'</div>'
    chart.append(row)
  })
}
$('#policy-task').onchange = renderPolicies
translate()
fetch('study.json').then(response => {
  if (!response.ok) throw new Error('Data unavailable')
  return response.json()
}).then(data => {
  study = data
  translate()
  renderTrace()
}).catch(error => {
  $('#load-error').hidden = false
  console.error(error)
})
