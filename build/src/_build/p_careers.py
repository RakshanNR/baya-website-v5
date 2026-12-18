from common import *
from p_rest import OFFICES

ROLES_URL = 'https://bayasystems.com/careers/#open-positions'

REEL = [
    ('c-us-team.webp', 'Santa Clara, California', 'Hard problems.<br><span class="grad">Silicon that ships.</span>', 'Our fabrics sit at the centre of AI and compute chips, so the work you do lands in real silicon.'),
    ('c-collab.webp', 'Engineering, every day', 'Whiteboards, not<br><span class="grad">bureaucracy.</span>', 'Small teams, direct conversations, and decisions made by the people closest to the problem.'),
    ('c-bangalore-team.webp', 'Bengaluru, India', 'One team across<br><span class="grad">three continents.</span>', 'Architecture, design, verification and software, working as one across time zones.'),
    ('c-happyhour.webp', 'Weave · Sip · Connect', 'We celebrate<br><span class="grad">the wins together.</span>', 'Tape-outs, launches and awards: we make time to mark the milestones.'),
    ('c-uk-team.webp', 'Cambridge, United Kingdom', 'Decades of<br><span class="grad">on-chip networks.</span>', 'Learn from engineers who have built generations of industry-defining interconnects.'),
    ('c-lounge.webp', 'Room to recharge', 'Room to think.<br><span class="grad">Room to play.</span>', 'Table tennis, foosball, good coffee and a view: space to step back from the screen.'),
]

def reel():
    slides = ''.join(f'''<figure class="reel-s{' on' if i == 0 else ''}"><img src="assets/img/{im}" alt="{esc(loc)}" loading="{'eager' if i < 2 else 'lazy'}"><figcaption><span class="reel-loc">{ico('pin')}{loc}</span><h3>{h}</h3><p>{p}</p></figcaption></figure>''' for i, (im, loc, h, p) in enumerate(REEL))
    bars = ''.join('<button aria-label="Show slide"><i></i></button>' for _ in REEL)
    return f'<div class="reel rv" data-reel>{slides}<div class="reel-bars">{bars}</div><button class="reel-pause" aria-label="Pause">❚❚</button></div>'

def careers():
    hero_imgs = ['c-us-team.webp', 'c-office-blr.webp', 'c-happyhour.webp', 'c-uk-team.webp']
    hs = ''.join(f'<img src="assets/img/{im}" alt="" class="{"on" if i == 0 else ""}">' for i, im in enumerate(hero_imgs))
    hero_html = f'''<section class="hero photo-hero" data-heroshow><div class="ph-imgs">{hs}</div><div class="ph-shade"></div><div class="wrap"><div style="max-width:860px">
<div class="eyebrow rv">Careers at Baya</div>
<h1 class="rv d1">Weave the future<br><span class="grad">of intelligent compute.</span></h1>
<p class="lead rv d2">Join the team building the connectivity platform behind the next generation of AI and compute silicon. Hard problems, world-class peers, and work that ships in real chips.</p>
<div class="ctas rv d3"><a href="{ROLES_URL}" class="btn btn-primary" target="_blank" rel="noopener">See open roles{ARROW}</a><a class="play" href="#life"><i></i>Life at Baya</a></div>
</div></div></section>'''
    offices = ''.join(f'<div class="card office rv d{i}"><span class="tag" style="margin-bottom:6px">{k}</span><h4>{n}</h4><p>{a}</p></div>' for i, (n, k, a) in enumerate(OFFICES))
    gallery = ''.join(f'<figure class="gal-i rv d{i%3} {cls}"><img src="assets/img/{im}" alt="{esc(c)}" loading="lazy"><figcaption>{c}</figcaption></figure>' for i, (im, c, cls) in enumerate([
        ('c-bangalore-team.webp', 'The Bengaluru team', 'wide top'),
        ('c-lounge.webp', 'Bengaluru break-out space', ''),
        ('c-collab2.webp', 'Design review, Santa Clara', ''),
        ('c-happyhour.webp', 'Weave · Sip · Connect, RISC-V Summit', ''),
        ('c-office-blr.webp', 'Our Bengaluru engineering floor', ''),
        ('c-us-team-2.webp', 'Santa Clara headquarters', 'wide'),
        ('c-uk-team.webp', 'Cambridge, at the Bradfield Centre', ''),
    ]))
    values = [('heart','Passion','We love the hard problems at the heart of intelligent compute.'),('eye','Authenticity','We say what we mean and do what we say.'),
              ('users','Customer focus','Our customers\u2019 silicon succeeding is our success.'),('sparkle','Innovation','We invent where others iterate.'),
              ('target','Accountability','We own outcomes, end to end.'),('trophy','Excellence','We hold a high bar, and help each other clear it.')]
    benefits = [('chart','Financial',['Equity in a venture-backed company','Competitive compensation','Life insurance','Retirement / 401(k)']),
                ('sparkle','Work &amp; growth',['Frontier semiconductor and AI problems','World-class peers and mentors','Merit-based promotion','Conferences and learning']),
                ('heart','Health &amp; wellbeing',['Physical and mental healthcare','Stocked kitchen','On-site fitness','Flexible ways of working']),
                ('users','Family &amp; community',['Paid parental leave','Catered team lunches','Team outings and celebrations','Social and community events'])]
    teams = ['Architecture','RTL design','Verification','Physical design','Software &amp; AI','EDA &amp; tooling','Applications engineering','Product &amp; marketing','Sales &amp; business']
    steps = [('Apply','Send your CV for an open role, or introduce yourself.'),('Intro call','A conversation about you, the role and what we\u2019re building.'),
             ('Technical conversations','Real problems, discussed with the engineers you\u2019d work with.'),('Meet the team','Spend time with your future peers and leaders.'),
             ('Offer','A clear offer, and a warm welcome on day one.')]
    body = hero_html + f'''
<section class="tight" style="padding-top:0"><div class="kpis car-kpis" style="--n:4">
  <div class="rv"><div class="n grad">4</div><div class="l">offices on three continents</div></div>
  <div class="rv d1"><div class="n grad">Proven</div><div class="l">in multiple tape-outs and test chips</div></div>
  <div class="rv d2"><div class="n grad">2026</div><div class="l">Elektra Start-up of the Year</div></div>
  <div class="rv d3"><div class="n grad">ISO 9001</div><div class="l">certified quality, built in</div></div>
</div></section>

<section id="life"><div class="wrap">
  {section_head('Life at Baya','Ambitious work.<br><span class="grad">Good people.</span>','A look inside our teams in Santa Clara, Austin, Cambridge and Bengaluru.',center=True)}
  <div class="mt">{reel()}</div>
</div></section>

<section id="why" style="padding-top:20px"><div class="wrap">
  {section_head('Why Baya','Do the best work<br><span class="grad">of your career.</span>')}
  <div class="mt">{feats([('chip','The defining problem','Data movement now decides what AI silicon can do. You\u2019ll work on the fabric at the centre of it.'),
                          ('users','World-class peers','Architects and engineers who have built generations of on-chip networks, side by side with new talent.'),
                          ('target','Real ownership','Small teams and direct impact: your ideas reach silicon, and you share in the upside.'),
                          ('scale','Room to grow','Broad problems across IP, software and AI, with merit-based growth as the company scales.')], cols=4)}</div>
</div></section>

<section id="values" style="padding-top:20px"><div class="wrap">
  {section_head('How we work','Six values.<br><span class="grad">Every day.</span>',center=True)}
  <div class="values mt">{''.join(f'<div class="card val rv d{i%3}"><div class="ico">{ico(ic)}</div><div><h4>{t}</h4><p>{d}</p></div></div>' for i,(ic,t,d) in enumerate(values))}</div>
</div></section>

<section id="benefits" style="padding-top:20px"><div class="wrap">
  {section_head('Benefits &amp; wellbeing','We take care<br><span class="grad">of our people.</span>')}
  <div class="g4 mt">{''.join(f'<div class="card ben rv d{i}"><div class="ico">{ico(ic)}</div><h4>{t}</h4><ul class="ticks">{"".join(f"<li>{x}</li>" for x in xs)}</ul></div>' for i,(ic,t,xs) in enumerate(benefits))}</div>
  <p class="src">Benefits vary by location and role.</p>
</div></section>

<section id="gallery" style="padding-top:20px"><div class="wrap">
  {section_head('Around the offices','Where great silicon<br><span class="grad">gets made.</span>')}
  <div class="gal mt">{gallery}</div>
</div></section>

<section id="teams" style="padding-top:20px"><div class="wrap"><div class="split" style="align-items:start">
  <div>{section_head('Teams','Find your place<br><span class="grad">on the team.</span>','We hire across the stack, from micro-architecture to go-to-market.')}
    <div class="chips mt-m rv">{''.join(f'<span class="chip" style="font-family:var(--h);font-size:14px;color:#fff;padding:9px 16px">{t}</span>' for t in teams)}</div>
    <div class="ctas rv"><a href="{ROLES_URL}" class="btn btn-primary" target="_blank" rel="noopener">See open roles{ARROW}</a></div></div>
  <div>{section_head('Hiring process','Simple, human,<br><span class="grad">and quick.</span>')}<div class="hire mt-m">{''.join(f'<div class="rv d{i%4}"><b>{i+1:02d}</b><div><h4>{t}</h4><p>{d}</p></div></div>' for i,(t,d) in enumerate(steps))}</div></div>
</div></div></section>

<section id="offices" style="padding-top:20px"><div class="wrap">
  {section_head('Offices','Four offices.<br><span class="grad">Three continents.</span>')}
  <div class="g4 mt">{offices}</div>
</div></section>
''' + cta('Ready to build <span class="grad">what\u2019s next?</span>', 'Browse open roles across engineering, product and business, or introduce yourself.', ('See open roles', ROLES_URL), ('Contact us', 'contact.html'))
    return ('careers', 'Careers', 'Careers at Baya Systems: build the connectivity platform for intelligent compute in Santa Clara, Austin, Cambridge and Bengaluru.', 'company', body)

PAGES = [careers]
