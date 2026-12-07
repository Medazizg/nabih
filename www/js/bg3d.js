/* ============================================================
   خلفية ثلاثية الأبعاد — WebGL صغير بلا مكتبات (~8KB)
   أشكال منخفضة المضلّعات تطوف وتدور + parallax مع حركة الإصبع/الجهاز
   ============================================================ */
var BG3D=(function(){
  var gl,canvas,prog,loc={},objs=[],raf=0,t0=Date.now(),running=false;
  var px=0,py=0,tx=0,ty=0;            /* parallax (current / target) */
  var FOG=[0.969,0.949,0.996];        /* يطابق لون خلفية الصفحة */

  /* ---------- mat4 ---------- */
  function ident(){ return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
  function persp(fov,asp,n,f){
    var t=1/Math.tan(fov/2), o=new Float32Array(16);
    o[0]=t/asp; o[5]=t; o[10]=(f+n)/(n-f); o[11]=-1; o[14]=2*f*n/(n-f);
    return o;
  }
  function mul(a,b){
    var o=new Float32Array(16);
    for(var i=0;i<4;i++) for(var j=0;j<4;j++){
      var s=0; for(var k=0;k<4;k++) s+=a[k*4+j]*b[i*4+k];
      o[i*4+j]=s;
    }
    return o;
  }
  function trans(x,y,z){ var m=ident(); m[12]=x; m[13]=y; m[14]=z; return m; }
  function scal(s){ var m=ident(); m[0]=m[5]=m[10]=s; return m; }
  function rotX(a){ var c=Math.cos(a),s=Math.sin(a),m=ident(); m[5]=c;m[6]=s;m[9]=-s;m[10]=c; return m; }
  function rotY(a){ var c=Math.cos(a),s=Math.sin(a),m=ident(); m[0]=c;m[2]=-s;m[8]=s;m[10]=c; return m; }
  function rotZ(a){ var c=Math.cos(a),s=Math.sin(a),m=ident(); m[0]=c;m[1]=s;m[4]=-s;m[5]=c; return m; }
  function norm3(m){ /* normal matrix (rotation part, uniform scale) */
    return new Float32Array([m[0],m[1],m[2], m[4],m[5],m[6], m[8],m[9],m[10]]);
  }

  /* ---------- geometry (flat-shaded low poly) ---------- */
  function faces(verts,idx){
    var pos=[],nrm=[];
    for(var i=0;i<idx.length;i+=3){
      var a=verts[idx[i]], b=verts[idx[i+1]], c=verts[idx[i+2]];
      var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
      var vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      var nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
      var l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l;
      [a,b,c].forEach(function(p){ pos.push(p[0],p[1],p[2]); nrm.push(nx,ny,nz); });
    }
    return { pos:new Float32Array(pos), nrm:new Float32Array(nrm), count:pos.length/3 };
  }
  function geoCube(){
    var v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    var i=[0,2,1,0,3,2, 4,5,6,4,6,7, 0,1,5,0,5,4, 2,3,7,2,7,6, 1,2,6,1,6,5, 0,4,7,0,7,3];
    return faces(v,i);
  }
  function geoOcta(){
    var v=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    var i=[0,2,4, 2,1,4, 1,3,4, 3,0,4, 2,0,5, 1,2,5, 3,1,5, 0,3,5];
    return faces(v,i);
  }
  function geoTetra(){
    var v=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]];
    var i=[0,1,2, 0,3,1, 0,2,3, 1,3,2];
    return faces(v,i);
  }
  function geoIco(){
    var t=(1+Math.sqrt(5))/2;
    var v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
           [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(function(p){
      var l=Math.hypot(p[0],p[1],p[2]); return [p[0]/l,p[1]/l,p[2]/l];
    });
    var i=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,
           3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
    return faces(v,i);
  }
  function geoRing(seg){ /* حلقة منخفضة المضلّعات (شكل "قطعة لغز" دوّارة) */
    var R=1, r=.38, v=[], idx=[], s=seg||8, s2=6, a,b,i,j;
    for(i=0;i<s;i++) for(j=0;j<s2;j++){
      a=i/s*Math.PI*2; b=j/s2*Math.PI*2;
      v.push([(R+r*Math.cos(b))*Math.cos(a),(R+r*Math.cos(b))*Math.sin(a),r*Math.sin(b)]);
    }
    for(i=0;i<s;i++) for(j=0;j<s2;j++){
      var a0=i*s2+j, a1=((i+1)%s)*s2+j, a2=((i+1)%s)*s2+(j+1)%s2, a3=i*s2+(j+1)%s2;
      idx.push(a0,a1,a2, a0,a2,a3);
    }
    return faces(v,idx);
  }

  var VS='attribute vec3 p;attribute vec3 n;uniform mat4 uP,uV,uM;uniform mat3 uN;'+
         'varying vec3 vn;varying float vd;void main(){vec4 w=uM*vec4(p,1.0);vec4 e=uV*w;'+
         'gl_Position=uP*e;vn=normalize(uN*n);vd=-e.z;}';
  var FS='precision mediump float;uniform vec3 uC,uF;uniform float uN0,uN1;varying vec3 vn;varying float vd;'+
         'void main(){vec3 l1=normalize(vec3(0.45,0.85,0.55));vec3 l2=normalize(vec3(-0.65,-0.25,0.5));'+
         'float d=max(dot(vn,l1),0.0)*0.8+max(dot(vn,l2),0.0)*0.35+0.3;'+
         'float f=clamp((vd-uN0)/(uN1-uN0),0.0,1.0);'+
         'gl_FragColor=vec4(mix(uC*d,uF,f*0.92),1.0);}';

  function shader(type,src){
    var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) return null;
    return s;
  }
  function buffers(g){
    var b={ pos:gl.createBuffer(), nrm:gl.createBuffer(), count:g.count };
    gl.bindBuffer(gl.ARRAY_BUFFER,b.pos); gl.bufferData(gl.ARRAY_BUFFER,g.pos,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.nrm); gl.bufferData(gl.ARRAY_BUFFER,g.nrm,gl.STATIC_DRAW);
    return b;
  }
  function rnd(a,b){ return a+Math.random()*(b-a); }

  function init(){
    canvas=document.getElementById('bg3d');
    if(!canvas) return false;
    try{ gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
             ||canvas.getContext('experimental-webgl'); }catch(e){ gl=null; }
    if(!gl) return false;
    var vs=shader(gl.VERTEX_SHADER,VS), fs=shader(gl.FRAGMENT_SHADER,FS);
    if(!vs||!fs) return false;
    prog=gl.createProgram(); gl.attachShader(prog,vs); gl.attachShader(prog,fs); gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    loc.p=gl.getAttribLocation(prog,'p'); loc.n=gl.getAttribLocation(prog,'n');
    ['uP','uV','uM','uN','uC','uF','uN0','uN1'].forEach(function(k){ loc[k]=gl.getUniformLocation(prog,k); });
    gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.n);
    gl.enable(gl.DEPTH_TEST); gl.clearColor(FOG[0],FOG[1],FOG[2],1);

    var geos=[buffers(geoIco()),buffers(geoCube()),buffers(geoOcta()),buffers(geoTetra()),buffers(geoRing(9))];
    var COLORS=[[0.43,0.23,0.96],[0.96,0.65,0.14],[0.05,0.62,0.43],[0.93,0.28,0.60],[0.17,0.56,0.88]];
    var N = (navigator.hardwareConcurrency && navigator.hardwareConcurrency<=4) ? 16 : 24;
    objs=[];
    for(var i=0;i<N;i++){
      objs.push({
        g:geos[i%geos.length],
        c:COLORS[(i*3)%COLORS.length],
        x:rnd(-7.5,7.5), y:rnd(-5,5), z:rnd(-21,-7),
        s:rnd(.22,.52),
        rx:rnd(0,6.3), ry:rnd(0,6.3), rz:rnd(0,6.3),
        vx:rnd(-.17,.17), vy:rnd(-.13,.13), vz:rnd(-.1,.1),
        bob:rnd(.25,.75), ph:rnd(0,6.3)
      });
    }
    resize();
    addEventListener('resize',resize);
    addEventListener('pointermove',function(e){
      tx=(e.clientX/innerWidth-.5)*1.5; ty=(e.clientY/innerHeight-.5)*1.1;
    },{passive:true});
    addEventListener('deviceorientation',function(e){
      if(e.gamma==null) return;
      tx=Math.max(-1.5,Math.min(1.5,e.gamma/28)); ty=Math.max(-1.1,Math.min(1.1,(e.beta-45)/38));
    },{passive:true});
    document.addEventListener('visibilitychange',function(){ document.hidden?stop():start(); });
    return true;
  }
  function resize(){
    if(!canvas) return;
    var dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.floor(innerWidth*dpr); canvas.height=Math.floor(innerHeight*dpr);
    canvas.style.width=innerWidth+'px'; canvas.style.height=innerHeight+'px';
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function frame(){
    raf=0; if(!running) return;
    var t=(Date.now()-t0)/1000;
    px+=(tx-px)*.045; py+=(ty-py)*.045;
    var proj=persp(1.0, canvas.width/canvas.height, .1, 40);
    var view=trans(-px*1.1, py*.9, 0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.uP,false,proj);
    gl.uniformMatrix4fv(loc.uV,false,view);
    gl.uniform3fv(loc.uF,FOG); gl.uniform1f(loc.uN0,9.0); gl.uniform1f(loc.uN1,24.0);
    for(var i=0;i<objs.length;i++){
      var o=objs[i];
      var m=mul(trans(o.x, o.y+Math.sin(t*o.bob+o.ph)*.45, o.z),
            mul(rotY(o.ry+t*o.vy), mul(rotX(o.rx+t*o.vx), mul(rotZ(o.rz+t*o.vz), scal(o.s)))));
      gl.uniformMatrix4fv(loc.uM,false,m);
      gl.uniformMatrix3fv(loc.uN,false,norm3(m));
      gl.uniform3fv(loc.uC,o.c);
      gl.bindBuffer(gl.ARRAY_BUFFER,o.g.pos); gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,o.g.nrm); gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.TRIANGLES,0,o.g.count);
    }
    raf=requestAnimationFrame(frame);
  }
  function start(){
    if(running||!gl) return;
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){ running=true; frameOnce(); running=false; return; }
    running=true; if(!raf) raf=requestAnimationFrame(frame);
  }
  function frameOnce(){ var r=running; running=true; frame(); running=r; if(raf){ cancelAnimationFrame(raf); raf=0; } }
  function stop(){ running=false; if(raf){ cancelAnimationFrame(raf); raf=0; } }
  return {
    boot:function(on){
      if(!init()){ var c=document.getElementById('bg3d'); if(c) c.style.display='none'; return false; }
      if(on) start(); else { frameOnce(); canvas.style.opacity=0; }
      return true;
    },
    set:function(on){
      if(!canvas) return;
      canvas.style.opacity=on?'':'0';
      if(on) start(); else stop();
    }
  };
})();
