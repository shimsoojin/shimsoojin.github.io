INK="#1F1B16"
BODY="M100 14 C152 14 186 66 186 134 C186 192 150 222 100 222 C50 222 14 192 14 134 C14 66 48 14 100 14Z"
def gugu(w=200, expr="default", rot=0):
    h=w*240/200
    if expr=="blink":
        eyes=f'<path d="M44 114 Q64 128 84 114" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M116 114 Q136 128 156 114" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    elif expr=="happy":
        eyes=f'<path d="M44 122 Q64 98 84 122" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M116 122 Q136 98 156 122" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    else:
        r=25 if expr=="surprised" else 22
        eyes="".join(f'<circle cx="{x}" cy="116" r="{r}" fill="{INK}"/><circle cx="{x-5}" cy="109" r="{r*0.36:.1f}" fill="#fff"/><circle cx="{x+6}" cy="124" r="{r*0.17:.1f}" fill="#fff"/>' for x in (64,136))
    sweat=f'<path d="M168 70 C176 82 178 90 172 96 C166 100 158 94 162 84 Z" fill="#8EC5FF" stroke="{INK}" stroke-width="4"/>' if expr=="surprised" else ""
    beak='<ellipse cx="101" cy="146" rx="9" ry="11" fill="#FF8A3D" stroke="#1F1B16" stroke-width="4"/>' if expr=="surprised" else f'<path d="M84 134 L118 128 L102 154 Z" fill="#FF8A3D" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    return f'''<svg width="{w}" height="{h:.0f}" viewBox="0 0 200 240" style="overflow:visible;transform:rotate({rot}deg)">
<ellipse cx="78" cy="226" rx="16" ry="8" fill="#FF8A3D" stroke="{INK}" stroke-width="5"/><ellipse cx="122" cy="226" rx="16" ry="8" fill="#FF8A3D" stroke="{INK}" stroke-width="5"/>
<path d="{BODY}" fill="{INK}" transform="translate(7,7)"/>
<ellipse cx="18" cy="150" rx="14" ry="30" fill="#CFCFCF" stroke="{INK}" stroke-width="6" transform="rotate(18 18 150)"/>
<ellipse cx="182" cy="150" rx="14" ry="30" fill="#CFCFCF" stroke="{INK}" stroke-width="6" transform="rotate(-18 182 150)"/>
<path d="{BODY}" fill="#fff" stroke="{INK}" stroke-width="7"/>
<ellipse cx="40" cy="152" rx="15" ry="9" fill="#FFC2D1"/><ellipse cx="160" cy="152" rx="15" ry="9" fill="#FFC2D1"/>
{eyes}{beak}{sweat}</svg>'''
def bubble(text, tail="right", size=26):
    tx = "right:34px" if tail=="right" else "left:34px"
    return f'''<div style="position:relative;display:inline-block;background:#fff;border:3.5px solid {INK};border-radius:22px;padding:12px 22px;font-size:{size}px;font-weight:700;color:{INK};white-space:nowrap;box-shadow:4px 4px 0 {INK}">{text}<div style="position:absolute;bottom:-15px;{tx};width:22px;height:22px;background:#fff;border-right:3.5px solid {INK};border-bottom:3.5px solid {INK};transform:rotate(45deg)"></div></div>'''

def teacher(w=200, blink=False):
    h=w*240/200
    if blink:
        eyes=f'<path d="M42 122 Q62 136 82 122" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M118 122 Q138 136 158 122" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    else:
        eyes="".join(f'<circle cx="{x}" cy="122" r="21" fill="{INK}"/><circle cx="{x+4}" cy="114" r="8" fill="#fff"/><circle cx="{x-8}" cy="130" r="3.6" fill="#fff"/>' for x in (62,138))
    body="M100 18 C156 18 190 72 190 150 C190 210 160 236 100 236 C40 236 10 210 10 150 C10 72 44 18 100 18Z"
    return f'''<svg width="{w}" height="{h:.0f}" viewBox="0 0 200 240" style="overflow:visible">
<line x1="10" y1="150" x2="-140" y2="-30" stroke="#B07A45" stroke-width="7" stroke-linecap="round"/>
<circle cx="-140" cy="-30" r="8" fill="#E5533D" stroke="{INK}" stroke-width="3"/>
<path d="{body}" fill="#fff" stroke="{INK}" stroke-width="7.5"/>
<ellipse cx="34" cy="160" rx="17" ry="10" fill="#FFC2D1"/><ellipse cx="166" cy="160" rx="17" ry="10" fill="#FFC2D1"/>
{eyes}
<path d="M82 142 L120 136 L103 164 Z" fill="#FF8A3D" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<ellipse cx="8" cy="150" rx="15" ry="27" fill="#D5D5D5" stroke="{INK}" stroke-width="6" transform="rotate(50 8 150)"/>
</svg>'''

def teacher2(w=200):
    h=w*240/200
    closed=f'<g id="eyesC" style="opacity:0"><path d="M42 122 Q62 136 82 122" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M118 122 Q138 136 158 122" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/></g>'
    opened='<g id="eyesO">'+"".join(f'<circle cx="{x}" cy="122" r="21" fill="{INK}"/><circle cx="{x+4}" cy="114" r="8" fill="#fff"/><circle cx="{x-8}" cy="130" r="3.6" fill="#fff"/>' for x in (62,138))+'</g>'
    body="M100 18 C156 18 190 72 190 150 C190 210 160 236 100 236 C40 236 10 210 10 150 C10 72 44 18 100 18Z"
    # arm group pivots at shoulder (30,160); stick gripped at wing tip
    arm=f'''<g id="arm" transform="rotate(0 30 168)">
<line x1="0" y1="176" x2="-150" y2="20" stroke="#8A5A2B" stroke-width="9" stroke-linecap="round"/>
<line x1="0" y1="176" x2="-150" y2="20" stroke="#C89156" stroke-width="5" stroke-linecap="round"/>
<circle cx="-152" cy="18" r="9" fill="#E5533D" stroke="{INK}" stroke-width="3.5"/>
<path d="M36 150 C10 150 -14 162 -16 178 C-18 192 4 196 22 188 C36 182 44 166 36 150 Z" fill="#D9D9D9" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
</g>'''
    return f'''<svg width="{w}" height="{h:.0f}" viewBox="0 0 200 240" style="overflow:visible">
<g id="footL"><ellipse cx="72" cy="236" rx="18" ry="9" fill="#FF8A3D" stroke="#1F1B16" stroke-width="5"/></g>
<g id="footR"><ellipse cx="128" cy="236" rx="18" ry="9" fill="#FF8A3D" stroke="#1F1B16" stroke-width="5"/></g>
<path d="{body}" fill="#fff" stroke="{INK}" stroke-width="7.5"/>
<ellipse cx="34" cy="160" rx="17" ry="10" fill="#FFC2D1"/><ellipse cx="166" cy="160" rx="17" ry="10" fill="#FFC2D1"/>
{opened}{closed}

<path id="beak" style="transform-origin:101px 140px" d="M82 142 L120 136 L103 164 Z" fill="#FF8A3D" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M170 150 C186 150 198 166 194 182 C190 194 176 192 170 182 Z" fill="#D9D9D9" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
{arm}</svg>'''
