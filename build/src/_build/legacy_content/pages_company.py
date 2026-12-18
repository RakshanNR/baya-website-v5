from common import *
from pages_home import ecosystem_wall
import os
IMGDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'baya', 'assets', 'img') if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')) else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'img')

LEAD = [
 ('sailesh-kumar','Dr. Sailesh Kumar','Founder &amp; Chief Executive Officer','Sailesh has spent more than 20 years architecting SoCs, fabrics, I/O and memory systems, pioneering several industry-first technologies at Huawei, NetSpeed, Intel and now Baya. He founded NetSpeed Systems and served as its CTO through its acquisition by Intel, where he became an Intel Fellow. He has published widely cited research and holds more than 150 patents.','PhD, Washington University in St. Louis · B.Tech, IIT Kanpur'),
 ('nandan-nayampally','Nandan Nayampally','Chief Commercial Officer','Nandan brings nearly 30 years across engineering, product and business leadership in processors and IP. He began on AMD\'s Athlon team, then spent 16 years at Arm, rising to general manager of its CPU business and first GM of its client business. He later led Amazon\'s third-party Alexa efforts and held leadership roles at Denali and BrainChip.','M.A. Computer Science, UT Austin · B.Tech, IIT Bombay'),
 ('james-aldis','Dr. James Aldis','Chief Hardware Architect','James has worked on on-die and inter-die networking since the early 2000s at TI, Imagination, Intel and others, building chips on many of the industry\'s NoC technologies. He has contributed to standards including SystemC-TLM, OCP-IP, AMBA and HSA.','PhD Electronic Engineering, University of York · BSc Pure Mathematics, University of Liverpool'),
 ('eric-norige','Dr. Eric Norige','Chief Software Architect','Eric has more than 30 years of programming experience across many domains, the last decade focused on network-on-chip. He was an early engineer at NetSpeed and a Principal Engineer at Intel after the acquisition.','PhD Computer Engineering, Michigan State · BA+BS Math/CS, Truman State'),
 ('amal-bommireddy','Amal Bommireddy','SVP, Chiplet Engineering &amp; Silicon Enablement','Amal leads Baya\'s chiplet and physical design engineering, working across architecture and implementation to expand Baya\'s capabilities and help customers bring next-generation systems to silicon. He brings more than three decades of experience at leading Bay Area technology companies.',''),
 ('alex-palus','Alex Palus','VP, Physical AI &amp; Automotive','Alex leads Baya\'s Physical AI and automotive business, bringing the connectivity platform to robotics, ADAS and software-defined vehicle compute.',''),
 ('kent-orthner','Kent Orthner','VP, Product Engineering','Kent has 25+ years in on-chip networks, FPGAs and high-speed connectivity. He was SVP of Engineering at Achronix, earlier helped build one of the industry\'s first scalable cache-coherent interconnects, and spent 11 years at Altera.','M.Eng. Electrical Engineering, Carleton University · B.Eng. Computer Engineering, University of Ottawa'),
 ('rob-telson','Rob Telson','VP, Worldwide Sales','Rob has 25+ years leading semiconductor and IP sales, with a focus on emerging technologies. He has held sales leadership roles at Arm, including its mobile expansion, Synopsys and BrainChip, and was VP of Global Sales at CELUS.','University of Arizona · Executive education, Harvard Business School'),
 ('nishant-rao','Nishant Rao','VP, Software Engineering','Nishant leads global development of the WeaverPro platform. He brings over a decade of software leadership in NoC, cache coherency and SoC integration, including at NetSpeed and as software lead for configurable fabrics at Intel, and holds 13+ patents, mostly on machine learning for NoC design.','MS, Georgia Tech · B.Tech, VJTI Mumbai'),
 ('joji-philip','Joji Philip','SVP, IP Engineering','Joji leads IP architecture, roadmap and delivery, scaling Baya\'s IP portfolio for next-generation chiplet-based systems. A founding engineer at NetSpeed, he has 20+ years of hardware IP development at Intel, Huawei, Qualcomm and Conexant, and built Baya\'s design and verification teams in the US and India.','M.S. Computer Engineering, NJIT · B.Eng. Electronics, University of Pune'),
]
BOARD = [
 ('jim-keller','Jim Keller','Chairman of the Board','Jim is one of the industry\'s most celebrated processor architects, known for landmark CPU and SoC work at DEC, AMD, Apple (via P.A. Semi), Intel and Tesla.','B.S. Electrical Engineering, Penn State'),
 ('stan-reiss','Stan Reiss','Board Member · Matrix','Stan is a partner at Matrix, backing early-stage technology companies for more than 20 years, with semiconductor investments including Acacia, Nubis and Lightmatter.','Cornell · two M.S. degrees, MIT · MBA, Harvard Business School'),
 ('manish-muthal','Manish Muthal','Board Member · Maverick Silicon','Manish is Senior Managing Director at Maverick Silicon. He was previously an SVP at KIOXIA, held executive roles at Intel, Xilinx, Broadcom and LSI, and co-founded venture-backed startups.','B.S., VNIT Nagpur · M.S. Computer Engineering, UC Santa Barbara'),
 ('siva-yerramilli','Siva K. Yerramilli','Board Member · Synopsys','Siva is SVP of Strategic Programs at Synopsys, leading its Corporate Incubation Group. Before joining Synopsys in 2019 he held senior roles at Intel, including Intel Custom Foundry, across a 37-year semiconductor career.','JNTU · Syracuse University · Executive program, Harvard'),
 ('sailesh-kumar','Dr. Sailesh Kumar','Board Member · Founder &amp; CEO','See leadership.',''),
]

def initials(n):
    import re
    w=[x for x in re.sub(r'\[.*?\]','',n.replace('Dr. ','')).split() if x]
    return (w[0][0]+(w[-1][0] if len(w)>1 else '')).upper()

def person(slug,name,title,bio,edu,prefix='l'):
    has = os.path.exists(os.path.join(IMGDIR, f'p-{slug}.webp'))
    ph = f'<img src="assets/img/p-{slug}.webp" alt="{esc(name)}" loading="lazy">' if has else f'<div class="mono">{initials(name)}</div>'
    todo = ''
    note = ''
    tid=f'{prefix}-{slug}'
    bph = f'<img src="assets/img/p-{slug}.webp" alt="">' if has else f'<div class="mono" style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--h);font-size:54px;font-weight:600;background:radial-gradient(circle at 30% 20%,rgba(47,140,255,.45),transparent 60%),#0d1a38">{initials(name)}</div>'
    return f'''<button class="card person rv{todo}" data-bio="{tid}"><div class="ph">{ph}</div><div class="meta"><b>{name}</b><span>{title}</span>{note}<span class="more">Read bio +</span></div></button>
<template id="{tid}"><div class="bio"><div class="ph">{bph}</div><div><div class="eyebrow">{title}</div><h3 style="font-size:30px">{name}</h3><p>{bio}</p>{f'<p style="font-size:13.5px;color:var(--dim)">{edu}</p>' if edu else ''}</div></div></template>'''

def leadership():
    lead = ''.join(person(*p) for p in LEAD)
    board = ''.join(person(*p,prefix='b') for p in BOARD)
    body = hero('Leadership','Built by people who\'ve<br><span class="grad">built this before.</span>','Leaders with a record of building disruptive products and companies: the team behind generations of industry-defining on-chip networks, backed by top-tier venture and strategic investors.','',fx='mesh',crumb=crumbs(('Company','about.html'),'Leadership'),short=True) + f'''
<section style="padding-top:20px"><div class="wrap">
  {section_head('Leadership team','Decades of interconnect leadership.')}
  <div class="people p5 mt">{lead}</div>
</div></section>
<section style="padding-top:20px"><div class="wrap">
  {section_head('Board of directors','Guided by industry legends.')}
  <div class="people p5 mt">{board}</div>
</div></section>
<section class="tight"><div class="wrap"><div class="card pad rv" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;padding:40px">
  <div><span class="tag">Investors</span><div class="chips">{''.join(f'<span class="chip" style="font-family:var(--h);font-size:15px;color:#fff;padding:10px 18px">{n}</span>' for n in ['Matrix','Maverick Silicon','Intel Capital','Synopsys'])}</div></div>
  <a href="about.html#investors" class="link">About our investors</a></div></div></section>
''' + cta('Join a team that\'s <span class="grad">done this before.</span>','We\'re hiring architects and engineers across four sites.',('Explore careers','careers.html'))
    return ('leadership','Leadership','Meet the Baya Systems leadership team and board of directors.','company',body)

WEAVE_SVG = '''<svg viewBox="0 0 400 400" style="width:100%;max-width:440px;margin:0 auto;display:block" aria-label="Woven threads forming a resilient structure">
<defs><linearGradient id="wv1" x1="0" x2="1"><stop offset="0" stop-color="#2f8cff"/><stop offset="1" stop-color="#2ee6b6"/></linearGradient><linearGradient id="wv2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffc531"/><stop offset="1" stop-color="#9b7dff"/></linearGradient></defs>
<g fill="none" stroke-width="7" stroke-linecap="round">''' + ''.join(f'<path d="M30 {60+i*40} C 130 {40+i*40}, 270 {80+i*40}, 370 {60+i*40}" stroke="url(#wv1)" opacity=".85"><animate attributeName="d" dur="{6+i%3}s" repeatCount="indefinite" values="M30 {60+i*40} C 130 {40+i*40}, 270 {80+i*40}, 370 {60+i*40};M30 {60+i*40} C 130 {80+i*40}, 270 {40+i*40}, 370 {60+i*40};M30 {60+i*40} C 130 {40+i*40}, 270 {80+i*40}, 370 {60+i*40}"/></path>' for i in range(8)) + ''.join(f'<path d="M{60+i*40} 30 C {40+i*40} 130, {80+i*40} 270, {60+i*40} 370" stroke="url(#wv2)" opacity=".55"><animate attributeName="d" dur="{7+i%4}s" repeatCount="indefinite" values="M{60+i*40} 30 C {40+i*40} 130, {80+i*40} 270, {60+i*40} 370;M{60+i*40} 30 C {80+i*40} 130, {40+i*40} 270, {60+i*40} 370;M{60+i*40} 30 C {40+i*40} 130, {80+i*40} 270, {60+i*40} 370"/></path>' for i in range(8)) + '</g></svg>'

OFFICES = [('Santa Clara, California','Headquarters','5201 Great America Parkway, Suite 100<br>Santa Clara, CA 95054, USA'),
           ('Austin, Texas','USA','7500 Rialto Blvd., Suite 1-250<br>Austin, TX 78735, USA'),
           ('Cambridge','United Kingdom','The Bradfield Centre, 184 Cambridge Science Park<br>Milton Road, Cambridge CB4 0GA, UK'),
           ('Bengaluru','India','Brigade Metropolis, Summit A, 13th Floor<br>Garudachar Palya, Mahadevapura, Bengaluru 560048')]
def offices():
    return ''.join(f'<div class="card pad-s rv d{i}"><div class="feat" style="padding:0;overflow:visible"><div class="ico" style="margin-bottom:12px">{ico("pin")}</div></div><span class="tag" style="margin-bottom:4px">{k}</span><h4>{n}</h4><p style="font-size:13.5px;margin-top:6px">{a}</p></div>' for i,(n,k,a) in enumerate(OFFICES))

def about():
    preview = ''.join(f'<button class="card person rv" data-bio="a-{s}"><div class="ph"><img src="assets/img/p-{s}.webp" alt="{n}" loading="lazy"></div><div class="meta"><b>{n}</b><span>{t}</span></div></button><template id="a-{s}"><div class="bio"><div class="ph"><img src="assets/img/p-{s}.webp" alt=""></div><div><div class="eyebrow">{t}</div><h3 style="font-size:30px">{n}</h3><p>{b}</p></div></div></template>' for s,n,t,b,e in LEAD[:4])
    body = hero('About Baya','Weaving the foundation<br><span class="grad">of intelligent compute.</span>','Baya Systems builds the connectivity platform for every silicon: WeaveIP system IP and WeaverPro system software, taking SoC and chiplet data movement from concept to design to deployment.',btn('Talk to us')+'<button class="play" data-film><i></i>Watch the overview</button>',fx='mesh',crumb=crumbs('Company'),centered=True) + f'''
<section><div class="wrap"><div class="split">
  <div>{section_head('Our mission','Taming the complexity of<br><span class="grad">next-generation design.</span>','AI and HPC systems combine CPUs, GPUs, accelerators and memory, putting enormous pressure on scalability, data movement, power, cost and software. Chiplets enable modular reuse, but bring new integration problems that demand intelligent, scalable fabric. Our mission is to make that connectivity fast to design, efficient in silicon and right the first time.')}</div>
  <div class="card pad rv d1" style="padding:40px">{WEAVE_SVG}</div>
</div></div></section>
<section style="padding-top:10px"><div class="wrap"><div class="card pad rv" style="padding:48px;display:grid;grid-template-columns:1fr 1.4fr;gap:40px;align-items:center">
  <div><span class="tag">Our inspiration</span><h2 style="font-size:clamp(30px,3.4vw,46px)">Named for the <span class="grad">baya weaver.</span></h2></div>
  <p style="font-size:17px">The baya weaver bird builds intricate hanging nests from many different materials, structures that are remarkably robust and safe yet extremely light and efficient. That is exactly what we set out to build in silicon: fabrics that weave many kinds of compute together, strong and efficient by design.</p>
</div></div></section>
<section><div class="wrap">
  {section_head('Baya at a glance','A focused company, proven in silicon.')}
  <div class="mt">{stats([('2023','founded in Santa Clara, California'),('3','continents: North America, Europe and Asia'),('Proven','in tape-outs, test chips and emulation of every customer design'),('ISO 9001','certified; ASIL-B Q1 2027, ASIL-D Q2 2027')])}</div>
  <div class="g2 mt-s">
    <a href="weaveip.html" class="card pad hov rv"><img src="assets/img/weaveip.webp" alt="WeaveIP" style="height:30px;width:auto"><p style="margin-top:14px">Silicon-proven unified fabric IP: Calico, Cashmere, Chiffon-AI, NeuraScale and D2D IP, as soft IP or a hardened fabric solution.</p><span class="link" style="margin-top:14px">Explore WeaveIP</span></a>
    <a href="weaverpro.html" class="card pad hov rv d1"><img src="assets/img/weaverpro.webp" alt="WeaverPro" style="height:24px;width:auto;margin-top:3px"><p style="margin-top:17px">AI-first system software: CacheStudio, FabricStudio and SystemStudio, from architecture to a verified SoC.</p><span class="link" style="margin-top:14px">Explore WeaverPro</span></a>
  </div>
</div></section>
<section style="padding-top:20px"><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap">{section_head('Leadership','Led by interconnect pioneers.')}<a class="link rv" href="leadership.html">Full leadership &amp; board</a></div>
  <div class="people mt">{preview}</div>
</div></section>
<section id="investors" style="scroll-margin-top:80px"><div class="wrap">
  {section_head('Investors','Backed by top-tier venture<br>and strategic investors.',center=True)}
  <div class="logo-wall mt rv" style="--n:4">{''.join(f'<div style="min-height:130px;font-size:22px">{n}<small>{k}</small></div>' for n,k in [('Matrix','Venture'),('Maverick Silicon','Venture'),('Intel Capital','Strategic'),('Synopsys','Strategic')])}</div>
</div></section>
<section id="partners" style="padding-top:20px;scroll-margin-top:80px"><div class="wrap">
  {section_head('Partner ecosystem','Built on open standards,<br>with partners across the stack.',center=True)}
  <div class="mt">{ecosystem_wall()}</div>
  <div class="ctas" style="justify-content:center"><a class="btn btn-primary" href="contact.html">Partner with us{ARROW}</a></div>
</div></section>
<section><div class="wrap">
  {section_head('Where we are','Four offices. Three continents.')}
  <div class="g4 mt">{offices()}</div>
  <p class="src">Customer support across Japan, Greater China and Asia-Pacific directly and through our channel partner AdoreSys.</p>
</div></section>
''' + cta('Help weave the future <span class="grad">of intelligent compute.</span>','Join the team, or partner with us.',('Explore careers','careers.html'),('Awards &amp; recognition','awards.html'))
    return ('about','About','About Baya Systems: our mission, inspiration, investors, partners and offices.','company',body)

def careers():
    body = hero('Careers','Solve the defining<br><span class="grad">problem in compute.</span>','Baya is a venture-backed team of architects, engineers and business professionals in Silicon Valley, Austin, Cambridge and Bengaluru. Our mission is simple to say and hard to do: move data efficiently across the most complex AI and chiplet systems ever built.','<a href="https://bayasystems.com/careers/#open-positions" class="btn btn-primary">See open roles'+ARROW+'</a><a href="contact.html" class="btn btn-ghost">Get in touch</a>',fx='mesh',crumb=crumbs(('Company','about.html'),'Careers')) + f'''
<section><div class="wrap">
  {section_head('How we work','Six values. Every day.',center=True)}
  <div class="mt">{feats([('heart','Passion','We love the hard problems at the heart of intelligent compute.'),('eye','Authenticity','We say what we mean and do what we say.'),('users','Customer focus','Our customers\' silicon succeeding is our success.'),('sparkle','Innovation','We invent where the industry has stalled.'),('target','Accountability','We own outcomes, end to end.'),('trophy','Excellence','We build things that are right the first time.')])}</div>
</div></section>
<section style="padding-top:20px"><div class="wrap">
  {section_head('Benefits &amp; wellbeing','We take care of our people.')}
  <div class="g4 mt">
    <div class="card pad-s rv"><h4>Financial</h4><ul class="ticks" style="margin-top:12px"><li style="font-size:14px">Equity and competitive compensation</li><li style="font-size:14px">Life insurance</li><li style="font-size:14px">Retirement / 401(k)</li></ul></div>
    <div class="card pad-s rv d1"><h4>Work &amp; growth</h4><ul class="ticks" style="margin-top:12px"><li style="font-size:14px">Frontier semiconductor work</li><li style="font-size:14px">World-class peers</li><li style="font-size:14px">Merit-based promotion</li></ul></div>
    <div class="card pad-s rv d2"><h4>Health</h4><ul class="ticks" style="margin-top:12px"><li style="font-size:14px">Physical and mental healthcare</li><li style="font-size:14px">Stocked kitchen</li><li style="font-size:14px">On-site fitness</li></ul></div>
    <div class="card pad-s rv d3"><h4>Family &amp; community</h4><ul class="ticks" style="margin-top:12px"><li style="font-size:14px">Paid parental leave</li><li style="font-size:14px">Catered lunches</li><li style="font-size:14px">Team and social events</li></ul></div>
  </div>
  <p class="src">Benefits vary by location and role.</p>
</div></section>
<section><div class="wrap">
  {section_head('Our offices','Where you\'ll work.')}
  <div class="g4 mt">{offices()}</div>
</div></section>''' + cta('Ready to build <span class="grad">what\'s next?</span>','Browse open roles across engineering, product and business.',('See open roles','https://bayasystems.com/careers/#open-positions'),('Contact us','contact.html'))
    return ('careers','Careers','Careers at Baya Systems: build the connectivity platform for intelligent compute in Santa Clara, Austin, Cambridge and Bengaluru.','company',body)

def support():
    body = hero('Customer support','We\'re here <span class="grad">to help.</span>','Technical issues, integration troubleshooting, product feedback or information requests: our team responds promptly through the Baya support portal.','<a href="https://support.bayasystems.com/portal/3" class="btn btn-primary">Open a ticket'+ARROW+'</a><a href="mailto:helpdesk@bayasystems.com" class="btn btn-ghost">helpdesk@bayasystems.com</a>',fx='dots',crumb=crumbs('Support'),short=True) + f'''
<section style="padding-top:10px"><div class="wrap"><div class="g3">
  <a href="https://support.bayasystems.com/portal/3" class="card prod rv"><div class="feat" style="padding:0;overflow:visible"><div class="ico">{ico('life')}</div></div><h3>Open a new ticket</h3><p>Report a technical issue or request help with integration.</p><span class="link">Go to portal</span></a>
  <a href="https://support.bayasystems.com/page/my-tickets" class="card prod rv d1"><div class="feat" style="padding:0;overflow:visible"><div class="ico">{ico('doc')}</div></div><h3>View your tickets</h3><p>Track the status of existing requests.</p><span class="link">My tickets</span></a>
  <a href="https://support.bayasystems.com/page/documentation" class="card prod rv d2"><div class="feat" style="padding:0;overflow:visible"><div class="ico">{ico('book')}</div></div><h3>Documentation &amp; guides</h3><p>TRMs, integration guides and product documentation.</p><span class="link">Browse docs</span></a>
</div>
<div class="card pad mt-s rv" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><div><span class="tag">Customer account</span><p>Log in with your support account to access tickets and documentation.</p></div><a class="btn btn-ghost" href="https://support.bayasystems.com/">Log in</a></div>
</div></section>''' + cta('Not a customer yet?','Questions about our products? Talk to our team.',('Contact us','contact.html'))
    return ('customer-support','Customer Support','Baya Systems customer support portal, tickets and documentation.','support',body)

def contact():
    body = hero('Contact','Let\'s build <span class="grad">something great.</span>','Product inquiries, partnerships, sales, press or technical questions: tell us what you\'re working on and the right person will get back to you.','',fx='dots',crumb=crumbs('Contact'),short=True) + f'''
<section style="padding-top:10px"><div class="wrap"><div class="g2" style="grid-template-columns:1.25fr 1fr;align-items:start">
  <div class="card pad rv" style="padding:40px"><h3 style="font-size:26px;margin-bottom:24px">Get in touch</h3>
    <form class="form" data-form>
      <label>First name<input required name="first" autocomplete="given-name"></label><label>Last name<input required name="last" autocomplete="family-name"></label>
      <label>Work email<input type="email" required name="email" autocomplete="email"></label><label>Company<input required name="company" autocomplete="organization"></label>
      <label>Country<input name="country" autocomplete="country-name"></label>
      <label>I'm interested in<select name="topic"><option>Product inquiry</option><option>WeaveIP</option><option>WeaverPro</option><option>Hardened fabric solution</option><option>Partnership</option><option>Sales</option><option>Press &amp; media</option><option>Technical support</option><option>Careers</option></select></label>
      <label class="full">How can we help?<textarea name="message" required></textarea></label>
      <div class="full"><button class="btn btn-primary">Send message{ARROW}</button></div>
      <div class="ok">Thanks for reaching out. We'll be in touch shortly.</div>
    </form></div>
  <div style="display:grid;gap:14px">
    <a href="customer-support.html" class="card pad-s hov rv"><span class="tag">Existing customer?</span><h4>Visit the support portal</h4><p style="font-size:13.5px;margin-top:4px">helpdesk@bayasystems.com</p></a>
    <a href="careers.html" class="card pad-s hov rv d1"><span class="tag">Job seeker?</span><h4>See open roles</h4></a>
    <div class="card pad-s rv d2">{SOCIAL.replace('class="social"','class="social" style="margin:0"')}</div>
  </div>
</div></div></section>
<section style="padding-top:20px"><div class="wrap">{section_head('Our offices','Visit us.')}<div class="g4 mt">{offices()}</div></div></section>'''
    return ('contact','Contact','Contact Baya Systems for product inquiries, partnerships, sales, press and support.','contact',body)

def quality():
    body = hero('Quality policy','Quality, <span class="grad">by design.</span>','Our commitment to customers is built into how we design, deliver and support every product.','',fx='mesh',crumb=crumbs(('Company','about.html'),'Quality policy'),short=True) + f'''
<section style="padding-top:10px"><div class="wrap"><div class="split" style="align-items:start">
  <div class="card pad rv" style="padding:40px"><span class="tag">Baya Systems quality policy</span><h3 style="font-size:24px;margin-bottom:18px">Our commitments</h3><ul class="ticks">
    <li>Deliver customer satisfaction through new technology, thoughtful design and responsible business practices.</li>
    <li>Continuously improve the quality and safety of our products and processes.</li>
    <li>Maintain sound financial management and a team focused on operational excellence.</li>
    <li>Operate a quality management system aligned with ISO 9001:2015 and OSHA, promoting safety, reliability and accountability.</li>
    <li>Comply with regulations and manage risk proactively to meet or exceed customer and industry expectations for quality, delivery and service.</li></ul></div>
  <div style="display:grid;gap:14px">
    <div class="card pad rv d1" style="border-color:rgba(46,230,182,.4)"><span class="tag" style="color:var(--teal)">Certified</span><h3>ISO 9001:2015</h3><p style="margin-top:8px;font-size:14.5px">Certified by TÜV Rheinland of North America, Inc. Scope: software-defined unified fabric that improves performance and scalability for SoCs and chiplets. Valid through July 30, 2028.</p></div>
    <div class="card pad rv d2"><span class="tag" style="color:var(--amber)">ASIL-B Q1 2027 · ASIL-D Q2 2027</span><h3>ISO 26262 · ASIL-B &amp; ASIL-D</h3><p style="margin-top:8px;font-size:14.5px">WeaveIP functional-safety certification with TÜV Rheinland, as SEooC IP with a complete FuSa package.</p></div>
  </div>
</div></div></section>'''
    return ('quality-policy','Quality Policy','Baya Systems quality policy and ISO 9001:2015 certification.','company',body)

PAGES = [about, leadership, careers, support, contact, quality]
