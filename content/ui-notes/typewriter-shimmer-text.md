---
title: Typewriter and shimmer text
summary: Text that types itself with steps(), and a headline with a moving shine.
tags:
  - css
  - keyframes
  - text
order: 5
level: Beginner
height: 250
usedOn: 
published: true
html: |-
  <p class="type">Hello, I build things for the web.</p>
  <h3 class="shine">Learning in public</h3>
css: |-
  body{padding:26px}
  .type{font:600 15px ui-monospace,Menlo,monospace;width:34ch;white-space:nowrap;overflow:hidden;
    border-right:3px solid #333A32;margin:0 0 22px;
    animation:typing 3s steps(34,end) both,blink .7s step-end infinite}
  @keyframes typing{from{width:0}}
  @keyframes blink{50%{border-color:transparent}}
  .shine{margin:0;font:800 36px Georgia,serif;
    background:linear-gradient(90deg,#333A32 40%,#8FB08A 50%,#333A32 60%) 0 0/200% 100%;
    -webkit-background-clip:text;background-clip:text;color:transparent;
    animation:shine 2.6s linear infinite}
  @keyframes shine{to{background-position:-200% 0}}
  @media (prefers-reduced-motion:reduce){.type,.shine{animation:none}.shine{color:#333A32;background:none}}
---
- The text box is exactly as wide as the text in `ch` units (34 characters), and `steps(34)` reveals one character per step.
- The blinking cursor is just a border that flips transparent.
- The shine is a gradient wider than the text, clipped to the letters, sliding sideways.
