---
title: Glass card
summary: A frosted, see-through card using backdrop-filter over moving colour.
tags:
  - css
  - backdrop-filter
  - gradient
order: 4
level: Beginner
height: 300
usedOn: 
published: true
html: |-
  <div class="stage">
    <span class="blob b1"></span><span class="blob b2"></span>
    <div class="glass"><h3>Glass card</h3><p>The shapes behind me are blurred, not me.</p></div>
  </div>
css: |-
  .stage{position:relative;min-height:280px;display:grid;place-items:center;overflow:hidden;background:#333A32}
  .blob{position:absolute;border-radius:50%;animation:drift 8s ease-in-out infinite alternate}
  .b1{width:170px;height:170px;background:#8FB08A;left:12%;top:14%}
  .b2{width:140px;height:140px;background:#E0A458;right:14%;bottom:10%;animation-delay:-4s}
  @keyframes drift{to{transform:translate(40px,-26px) scale(1.15)}}
  .glass{position:relative;width:min(300px,80%);padding:22px;color:#fff;border-radius:18px;
    background:rgba(255,255,255,.28);border:1px solid rgba(255,255,255,.4);
    box-shadow:0 10px 30px rgba(0,0,0,.3)}
  .glass h3{margin:0 0 4px;font:700 22px Georgia,serif}.glass p{margin:0}
  @supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)){
    .glass{background:rgba(255,255,255,.14);
      -webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%)}
  }
  @media (prefers-reduced-motion:reduce){.blob{animation:none}}
---
- `backdrop-filter` blurs what is *behind* the element, which is what makes it look like glass.
- It needs a see-through background (low alpha) or you will not see the effect.
- The `@supports` block gives older browsers a more solid card so the text stays readable.
