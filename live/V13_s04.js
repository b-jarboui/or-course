// STEP 04
// V13 — Choose the First Flour
// The physical green flour uses a green fill, while its variable y
// consistently uses pink labels, borders and algebraic highlighting.
// The signed scale compares symbolic M parts, not numerical estimates of M.
// Browser integration and visual rendering remain untested.

export default async function (L) {
  const {
    M, S, E, until, play, show, showA,
    T, pill, P, FW, FH, C
  } = L;

  const X = C.cyan || '#40D9F5';
  const Y = C.pink || '#F58BC8';
  const ART = '#FFAA66';
  const GOLD = C.amber || '#FFD166';
  const V = C.violet || '#AE9AFF';
  const GREEN = C.green || '#50DBA0';
  const FLOUR_GREEN = '#51B98B';
  const CORAL = '#FF777D';
  const INK = C.ink;
  const MUTED = C.muted;

  const fi=(m,t=0.45)=>new M.FadeIn(m,{runTime:t});
  const fo=(m,t=0.35)=>new M.FadeOut(m,{runTime:t});

  const CX=P?0:-3.30;
  const CW=P?6.65:5.85;
  const CP=P?[0,3.55,0]:[3.35,0.10,0];
  const PW=P?6.65:5.15;

  const ROW_Y=P?[-0.55,-2.60]:[0.15,-1.62];
  const HEAD_Y=P?1.75:2.05;
  const UNIT_PITCH=P?0.88:0.76;
  const UNIT_W=P?0.69:0.60;

  function txt(s,size,color,pos,max=FW-1.0) {
    const t=T(s,size,color,true);

    if(t.getWidth()>max) {
      t.scale(max/t.getWidth());
    }

    t.moveTo(pos);
    return t;
  }

  function rectangle(w,h,r,color,fill,opacity,pos) {
    const b=new M.RoundedRectangle({
      width:w,
      height:h,
      cornerRadius:r,
      color,
      strokeWidth:1.8
    });

    b.setFill(fill,opacity);
    b.moveTo(pos);

    return b;
  }

  function line(a,b,color,width=2.5) {
    return new M.Line({
      start:a,end:b,color,strokeWidth:width
    });
  }

  function arrow(a,b,color,width=3) {
    const dx=b[0]-a[0];
    const dy=b[1]-a[1];
    const n=Math.hypot(dx,dy);
    const ux=dx/n;
    const uy=dy/n;
    const h=0.18;

    return new M.VGroup(
      line(a,b,color,width),
      line(
        b,
        [
          b[0]-h*ux+0.10*uy,
          b[1]-h*uy-0.10*ux,0
        ],
        color,width
      ),
      line(
        b,
        [
          b[0]-h*ux-0.10*uy,
          b[1]-h*uy+0.10*ux,0
        ],
        color,width
      )
    );
  }

  function equation(tokens,pos,size,max) {
    const ts=tokens.map(([s,c])=>T(s,size,c,true));
    const gap=0.045;

    const w=ts.reduce(
      (sum,t)=>sum+t.getWidth(),0
    )+gap*(ts.length-1);

    const scale=Math.min(1,max/w);
    let left=pos[0]-w*scale/2;
    ts.forEach(t=>{
      const width=t.getWidth()*scale;
      if(scale<1) t.scale(scale);
      t.moveTo([left+width/2,pos[1],pos[2]]);
      left+=width+gap*scale;
    });
    return new M.VGroup(...ts);
  }

  const r=(s,c=INK)=>[[s,c]];

  // One calculation card; previous calculations disappear
  // completely before the next card is introduced.
  function makeCard(title,rows,color,pos=CP,width=PW) {
    const lh=P?0.65:0.60;
    const h=1.02+rows.length*lh;
    const top=pos[1]+h/2;

    const b=rectangle(
      width,h,0.18,color,C.card,0.96,pos
    );

    const heading=txt(
      title,P?22:21,color,
      [pos[0],top-0.35,0],
      width-0.55
    );

    const content=rows.map((row,i)=>equation(
      row,[pos[0],top-0.92-i*lh,0],
      P?30:28,width-0.6
    ));

    return new M.VGroup(b,heading,...content);
  }

  let panel=null;

  async function card(title,rows,color=GOLD,
                      pos=CP,width=PW) {
    if(panel) await play(fo(panel,0.25));

    panel=makeCard(title,rows,color,pos,width);
    await play(fi(panel,0.4));
  }

  // Each orange block represents an artificial unit.
  // The same kilogram contributes to both equations.
  // The coloured replacements are row contributions,
  // not separate purchases of flour.
  function slot(row,k) {
    const count=row===0?3:5;

    return [
      CX+(k-(count-1)/2)*UNIT_PITCH,
      ROW_Y[row]-0.17,
      0
    ];
  }

  function unit(row,k,color=ART,fill=ART) {
    return rectangle(
      UNIT_W,
      P?0.62:0.53,
      0.10,
      color,
      fill,
      0.72,
      slot(row,k)
    );
  }

  function rowFrame(row,name) {
    const yc=ROW_Y[row];

    const b=rectangle(
      CW,P?1.55:1.43,
      0.18,MUTED,C.card,0.85,
      [CX,yc,0]
    );

    const label=txt(
      name,P?23:21,ART,
      [CX,yc+0.42,0],CW-0.55
    );

    return new M.VGroup(b,label);
  }

  function flourHeader(type) {
    const isX=type==='x';

    const col=isX?X:Y;
    const fill=isX?X:FLOUR_GREEN;

    const name=isX?'Blue flour':'Green flour';

    const chip=rectangle(
      P?1.02:0.88,
      P?0.75:0.61,
      0.12,col,fill,0.65,
      [CX-1.78,HEAD_Y,0]
    );

    const kg=txt(
      '1 kg',P?22:19,INK,
      [CX-1.78,HEAD_Y,0],
      0.85
    );

    const title=equation(
      [[name,INK],['  ',INK],[type,col]],
      [CX+0.48,HEAD_Y+0.18,0],
      P?30:28,CW-2.2
    );

    const caption=txt(
      'Contribution to both rows',
      P?22:19,MUTED,
      [CX+0.48,HEAD_Y-0.29,0],
      CW-2.2
    );

    const cx=CX-1.78;
    const rim=HEAD_Y-(P?0.48:0.39);
    const bowlColor='#DCC8AC';
    const bowl=new M.Polygon({
      vertices:[
        [cx-0.69,rim,0],[cx+0.69,rim,0],
        [cx+0.38,rim-0.35,0],[cx-0.38,rim-0.35,0]
      ],
      color:bowlColor,strokeWidth:2
    });
    bowl.setFill(bowlColor,0.16);

    return {
      header:new M.VGroup(bowl,title,caption),
      portion:new M.VGroup(chip,kg)
    };
  }

  function makeReplacementStage(type) {
    const {header,portion}=flourHeader(type);
    const base=new M.VGroup(
      header,
      rowFrame(0,'First row · a'),
      rowFrame(1,'Second row · b')
    );

    const blocks=[
      Array.from({length:3},(_,k)=>unit(0,k)),
      Array.from({length:5},(_,k)=>unit(1,k))
    ];

    return {base,portion,blocks};
  }

  function allBlocks(stage) {
    return stage.blocks.flat();
  }

  async function revealStage(stage) {
    await play(fi(stage.base,0.55),new M.FadeIn(stage.portion,{
      shift:[0,0.38,0],runTime:0.70
    }));

    await play(new M.LaggedStart(
      allBlocks(stage).map(m=>fi(m,0.35)),
      {lagRatio:0.07,runTime:0.9}
    ));
  }

  async function clearStage(stage) {
    await play(
      fo(stage.base),
      fo(stage.portion),
      ...allBlocks(stage).map(m=>fo(m))
    );
  }

  // ──────────────────────────────────────────────
  // BLUE FLOUR: ONE UNIT REMOVED FROM EACH ROW
  // ──────────────────────────────────────────────

  await until(S(0));
  await card('Which flour lowers the cost more?',[
    [['x: blue flour',X],['   3 − 2M',INK]],
    [['y: green flour',Y],['   2 − 3M',INK]]
  ],GOLD,P?[0,0.25,0]:[0,0,0],P?CW:10.5);

  await until(S(1));
  await card('How does one kilogram change the cost?',[
    r('Real bill rises',INK),
    r('Artificial fine falls',ART)
  ],GOLD,P?[0,0.25,0]:[0,0,0],P?CW:10.5);

  async function replaceUnits(stage,replacements,color,fill) {
    await play(...replacements.map(([row,slot])=>
      new M.Transform(stage.blocks[row][slot],unit(row,slot,color,fill),
        {runTime:0.75})
    ));
  }

  await until(S(2));
  await play(fo(panel));
  panel=null;
  const blue=makeReplacementStage('x');
  await revealStage(blue);

  await until(S(3));
  await replaceUnits(blue,[[0,0],[1,0]],X,X);

  await until(S(4));
  await card('Artificial units removed',[r('1 + 1 = 2',ART)],X);

  await until(S(5));
  await card('Artificial fine saved',[r('2 × M = 2M',GOLD)],X);

  await until(S(6));
  await card('Real bill rises',[r('+3 coins',X),r('Fine saved: 2M',MUTED)],X);

  await until(S(7));
  await card('Cost change for x',[
    r('3 − 2M',X),
    r('Real cost − artificial cost saved',MUTED)
  ],X);

  await until(S(8));
  await clearStage(blue);
  await play(fo(panel));
  panel=null;
  const green=makeReplacementStage('y');
  await revealStage(green);

  await until(S(9));
  await card('Green flour in the rows',[
    r('y in the first row',Y),r('2y in the second row',Y)
  ],Y);

  await until(S(10));
  await replaceUnits(green,[[0,0],[1,0],[1,1]],Y,FLOUR_GREEN);

  await until(S(11));
  await card('Artificial units removed',[
    r('1 + 2 = 3',ART),r('Fine saved: 3M',GOLD)
  ],Y);

  await until(S(12));
  await card('Real bill rises',[r('+2 coins',Y),r('Fine saved: 3M',MUTED)],Y);

  await until(S(13));
  await card('Cost change for y',[
    r('2 − 3M',Y),
    r('Real cost − artificial cost saved',MUTED)
  ],Y);

  // ──────────────────────────────────────────────
  // SYMBOLIC SIGNED COST SCALE
  // ──────────────────────────────────────────────

  const SW=P?6.40:10.65;
  const SX=-SW/2;
  const SY=P?-0.85:-0.80;

  // Equal spacing represents equal multiples of M.
  // No finite numerical value is assigned to M.
  const at=k=>SX+(k+3.45)*SW/4.9;

  const SCALE_CARD=P?[0,3.25,0]:[0,1.15,0];
  const SCALE_CARD_W=P?6.65:8.80;

  function scaleMarker(k,name,color) {
    const px=at(k);

    const halo=new M.Dot({
      point:[px,SY,0],
      radius:P?0.23:0.27,
      color
    });
    halo.setFill(color,0.16);

    const dot=new M.Dot({
      point:[px,SY,0],
      radius:P?0.10:0.12,
      color
    });
    dot.setFill(color,1);

    const variable=txt(
      name,P?29:31,color,
      [px,SY+0.61,0],
      0.75
    );

    return new M.VGroup(halo,dot,variable);
  }

  function tick(k,label,color=MUTED) {
    const px=at(k);

    return new M.VGroup(
      line(
        [px,SY-0.10,0],
        [px,SY+0.10,0],
        color,1.8
      ),
      txt(
        label,P?20:23,color,
        [px,SY-0.43,0],
        P?1.05:1.5
      )
    );
  }

  function signedScale() {
    const zero=at(0);

    const left=line(
      [at(-3.35),SY,0],
      [zero,SY,0],
      GREEN,3.2
    );

    const right=line(
      [zero,SY,0],
      [at(1.25),SY,0],
      CORAL,3.2
    );

    const zeroTick=tick(0,'0',INK);

    const negLabel=txt(
      'Lower cost',P?24:26,GREEN,
      [(at(-3.35)+zero)/2,SY-1.03,0],
      P?3.7:5.0
    );

    const posLabel=txt(
      'Higher cost',P?20:25,CORAL,
      [(zero+at(1.25))/2,SY-1.03,0],
      P?1.85:3.0
    );

    const lowerArrow=arrow(
      [at(-0.40),SY-1.56,0],
      [at(-2.95),SY-1.56,0],
      GREEN,3.2
    );

    return new M.VGroup(
      left,right,zeroTick,
      negLabel,posLabel,lowerArrow
    );
  }

  const scale=signedScale();
  const xTick=tick(-2,'−2M',X);
  const yTick=tick(-3,'−3M',Y);

  const xMark=scaleMarker(-2,'x',X);
  const yMark=scaleMarker(-3,'y',Y);

  const sTick=tick(1,'+M',V);
  const sMark=scaleMarker(1,'s',V);

  await until(S(14));
  await clearStage(green);
  await play(fo(panel));
  panel=null;
  await play(fi(scale,0.65),fi(xTick),fi(yTick),fi(xMark),fi(yMark));
  await card('Which change is better?',[
    [['3 − 2M for x',X]],
    [['2 − 3M for y',Y]]
  ],GOLD,SCALE_CARD,SCALE_CARD_W);

  await until(S(15));
  await card('Compare the M parts first',[
    [['−2M',X],[' for x',INK]],
    [['−3M',Y],[' for y',INK]]
  ],GOLD,SCALE_CARD,SCALE_CARD_W);

  await until(S(16));
  await card('Which is smaller?',[
    [['−3M',Y],[' < ',INK],['−2M',X]]
  ],GREEN,SCALE_CARD,SCALE_CARD_W);

  await until(S(17));
  await card('Green flour lowers the cost more',[r('2 − 3M',Y)],
    GREEN,SCALE_CARD,SCALE_CARD_W);

  await until(S(18));
  await card('Compare ordinary numbers only if M parts tie',[
    [['M part',GOLD],[' first',INK]],
    r('Ordinary number second',MUTED)
  ],GOLD,SCALE_CARD,SCALE_CARD_W);

  await until(S(19));
  const wrong=txt('×',45,CORAL,[at(0.80),SY+0.45,0],0.7);
  await play(fi(wrong));
  await card('Common mistake',[
    r('Choosing a positive coefficient',CORAL),
    r('Positive means the cost rises',MUTED)
  ],CORAL,SCALE_CARD,SCALE_CARD_W);

  await until(S(21));
  await play(fo(wrong));
  await card('Choose the most negative coefficient',[
    [['3 − 2M',X],['   for x',X]],
    [['2 − 3M',Y],['   for y',Y]]
  ],GREEN,SCALE_CARD,SCALE_CARD_W);

  await play(new M.Indicate(yMark,{color:GREEN,runTime:0.8}));

  await until(S(23));
  await play(fi(sTick),fi(sMark));
  await card('Increasing surplus raises the cost',[
    [['s',V],[':  +M',GOLD]],
    r('A positive cost change',CORAL)
  ],V,SCALE_CARD,SCALE_CARD_W);

  await until(S(25));

  const ring=new M.Circle({
    radius:P?0.34:0.38,
    color:GREEN,
    strokeWidth:4
  });

  ring.setFill(GREEN,0);
  ring.moveTo([at(-3),SY,0]);

  const ringHalo=new M.Circle({
    radius:P?0.43:0.48,
    color:GREEN,
    strokeWidth:2
  });

  ringHalo.setFill(GREEN,0);
  ringHalo.setStrokeOpacity(0.26);
  ringHalo.moveTo([at(-3),SY,0]);

  const selected=new M.VGroup(ringHalo,ring);

  await play(fi(selected,0.65));

  await card('Entering variable',[
    [['y',Y],[' enters',GREEN]],
    r('2 − 3M',Y)
  ],GREEN,SCALE_CARD,SCALE_CARD_W);

  await until(S(26));
  await card('Entering variable',[
    [['y',Y],[' is the next variable to increase',INK]]
  ],GREEN,SCALE_CARD,SCALE_CARD_W);

  await until(S(27));
  await card('Why choose y?',[
    [['x',X],[' also removes artificial units',INK]]
  ],GOLD,SCALE_CARD,SCALE_CARD_W);

  await until(S(28));
  await card('Artificial units removed per kilogram',[
    [['x',X],[' removes 2',INK]],
    [['y',Y],[' removes 3',INK]]
  ],GOLD,SCALE_CARD,SCALE_CARD_W);

  await until(S(29));
  await card('Compare M parts first',[
    r('Pick the most negative coefficient',GREEN)
  ],GREEN,SCALE_CARD,SCALE_CARD_W);

  await until(S(30));
  await card('How much green flour can we add?',[r('Increase y',Y)],
    GREEN,SCALE_CARD,SCALE_CARD_W);

  await until(E(30));
  await play(
    fo(scale,0.42),fo(xTick,0.42),fo(yTick,0.42),fo(sTick,0.42),
    fo(xMark,0.42),fo(yMark,0.42),fo(sMark,0.42),fo(selected,0.42),
    fo(panel,0.42)
  );
}
