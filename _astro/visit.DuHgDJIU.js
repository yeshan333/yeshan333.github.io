import{C as e,D as t,J as n,Lt as r,O as i,Pt as a,Q as o,Rt as s,St as c,X as l,Y as u,_ as d,_t as f,b as p,ct as m,j as h,jt as g,q as _,st as v,t as y,x as ee,xt as te,zt as b}from"./three.module.CVSFt3_y.js";import{t as x}from"./GLTFLoader.D56bC5nY.js";var ne=`
  uniform mat4 neck;
  mat4 bend(vec3 p) {
    float height = p.y + .42*p.z - .66*max(0.,p.x-.87);
    float w = smoothstep(1.16,1.78,height);
    return (1.-w)*mat4(1.) + w*neck;
  }
`,re=`
  vec3 lipPigment(sampler2D atlas, vec3 rest, vec3 posed, float jaw, vec3 tint){
    if(rest.z>.66 && rest.y<-.34 && abs(rest.x)<.31 && jaw>.01){
      vec2 size=vec2(textureSize(atlas,0));
      vec2 mouth=vec2(size.x-450.,1450.)+posed.xy*vec2(400.,-400.);
      float m=(1.-smoothstep(.125,.29,abs(posed.x)))*
              smoothstep(.355,.445,-posed.y)*(1.-smoothstep(.565,.703,-posed.y));
      vec3 chin=textureLod(atlas,mouth/size,0.).rgb;
      return mix(tint,chin,m*smoothstep(.25,.89,jaw));
    }
    return tint;
  }
`;function ie(e,n,r,o,s){let l=e.geometry,{position:d,normal:f,uv:m,color:g,_groom:_}=l.attributes,v=l.index.array,y=e.name===`Head`,ee=e.name.startsWith(`Ear`),te=e.name===`Tail`,b=y&&l.morphAttributes.position?.[e.morphTargetDictionary.Blink],x=y&&l.morphAttributes.position?.[e.morphTargetDictionary.CloseJaw];if(!_||y&&(!b||!x||!l.morphTargetsRelative))throw Error(`Missing groom data or facial offsets for `+e.name);let ie=5712,S=()=>(ie=Math.imul(ie,1664525)+1013904223>>>0)/4294967296,ae=new a,C=new Uint16Array(v.length/3),w=0;for(let e=0;e<v.length;e+=3)ae.setFromAttributeAndIndices(d,v[e],v[e+1],v[e+2]),w+=C[e/3]=Math.floor(n*ae.getArea()+S());let T=y?20:16,E=new Float32Array(w*T),D=0;for(let e=0;e<v.length;e+=3){let t=v[e],n=v[e+1],r=v[e+2];for(let i=0;i<C[e/3];i++){let e=Math.sqrt(S()),i=1-e,a=S()*e,o=e-a,s=(e,s)=>i*e.getComponent(t,s)+a*e.getComponent(n,s)+o*e.getComponent(r,s),c=s(d,0),l=s(d,1),u=s(d,2),p=s(_,0),h=s(_,1),v=s(_,2);if(!(p*p+h*h+v*v<36e-6||!y&&!ee&&l<.018)){E[D++]=c,E[D++]=l,E[D++]=u,E[D++]=S();for(let e=0;e<3;e++)E[D++]=s(f,e);E[D++]=S(),E[D++]=p,E[D++]=h,E[D++]=v,E[D++]=S(),E[D++]=s(m||g,0),E[D++]=s(m||g,1),E[D++]=m?g?s(g,0):1:s(g,2),E[D++]=S(),b&&x&&(E[D++]=s(b,1),E[D++]=s(b,2),E[D++]=s(x,1),E[D++]=s(x,2))}}}let O=new t,k=new i(E.subarray(0,D),T),A=[`root`,`axis`,`comb`,`pigment`];y&&A.push(`expression`),A.forEach((e,t)=>O.setAttribute(e,new h(k,4,4*t))),O.instanceCount=D/T,O.setAttribute(`position`,new p([0,-1,0,0,1,0,.48,-.69,0,.48,.69,0,1,0,0],3)),O.setIndex([0,1,2,2,1,3,2,3,4]);let j=new c({side:2,transparent:!0,depthWrite:!0,forceSinglePass:!0,defines:{[y?`FACE`:ee?`EAR`:te?`TAIL`:`BODY`]:1},uniforms:{neck:r,lid:o,jaw:s,marking:{value:e.material.map}},vertexShader:`
      ${ne}
      attribute vec4 root,axis,comb,pigment;
      #ifdef FACE
        attribute vec4 expression;
        uniform float lid,jaw;
        ${re}
      #endif
      uniform sampler2D marking;
      varying vec4 tint;

      // The longitudinal highlight follows the strand tangent, including
      // at the curved end where the hair droops away from its root.
      float silk(vec3 tangent,vec3 halfVector,float exponent){
        float c=dot(tangent,halfVector);
        return pow(max(0.,1.-c*c),exponent);
      }
      void main(){
        vec3 p=root.xyz;
        vec3 n=normalize(axis.xyz);
        float len=length(comb.xyz);
        float t=position.x;
        float guard=step(.914,root.w);
        float down=1.-step(.49,root.w);
        float a=2.*axis.w-1., b=2.*comb.w-1., c=2.*pigment.w-1.;
        #ifdef TAIL
          vec3 base=pigment.rgb;
        #else
          vec3 base=textureLod(marking,pigment.xy,0.).rgb*pigment.z;
        #endif
        // Gentle, spatially correlated variations bend neighbours into
        // little tufts. Use the bind pose to keep these fixed on the skin.
        vec3 field=p*vec3(28.,36.,31.);
        vec3 tuft=sin(field+1.6*sin(field.zxy*.63)+field.yzx*.51);
        vec3 fine=sin(field.yzx*2.67+tuft*1.53);
        float lock=dot(tuft,vec3(.48,.29,.23));
        vec3 guide=comb.xyz/len;
        vec3 scatter=.17*tuft+.076*fine+(.089+.052*down+.04*guard)*vec3(a,b,c);
        vec3 d=normalize(guide+scatter-n*dot(n,scatter));
        len*=(1.-.36*down+.31*guard)*(.96+.214*c+.13*lock);
        float width=.00231;
        float shade=0.;
        float darkTips=.16;
        #ifdef FACE
          p.yz+=expression.xy*lid+expression.zw*jaw;
          base=lipPigment(marking,root.xyz,p,jaw,base);
          float close=smoothstep(.26,.78,length(p.xy));
          width=mix(.00127,.00198,close);
          len*=.8+.153*close;
          darkTips=.24+.41*smoothstep(-.05,.42,p.y);
          shade=.094*smoothstep(.48,.9,-p.y)+.034*smoothstep(.0,.44,p.y);
        #elif defined(EAR)
          width=.00143;
          darkTips=.06;
          float inner=smoothstep(.12,.63,n.z);
          base=mix(base,vec3(.89,.77,.66),inner*(.145+.35*guard));
        #elif defined(TAIL)
          width=.00213;
          len*=.87;
          darkTips=.41;
        #else
          float paw=(1.-smoothstep(.4,.76,p.y))*smoothstep(.13,.83,p.z);
          float chest=1.-smoothstep(.45,1.32,length(vec2(p.x,p.y-1.3)));
          len*=1.-.26*chest;
          width=mix(.00222,.00168,paw);
          shade=.105*smoothstep(.5,1.,n.y);
          shade+=.107*chest*smoothstep(1.02,1.57,p.y);
          darkTips=.24+.43*smoothstep(.76,1.45,p.y)*smoothstep(-.3,.84,p.x);
        #endif
        width*=(1.+.21*a-.16*guard-.06*down);
        // Quadratic arch. Stems stand out from the warm undercoat and turn
        // parallel to the surface at the tips. Some guard hairs break free.
        vec3 curve=n*(.128+.106*b+.073*down)+vec3(.093*c,.092+.078*a,.082*b);
        vec3 q=p+len*((t-.037)*d+curve*t*(1.-t));
        vec3 tangent=normalize(d+curve*(1.-2.*t));
        #if defined(BODY) || defined(TAIL)
          q.y=max(q.y,.007);
        #endif
        #ifdef BODY
          mat4 joint=bend(p);
          q=(joint*vec4(q,1.)).xyz;
          n=mat3(joint)*n;
          tangent=mat3(joint)*tangent;
        #endif
        vec3 eye=(modelViewMatrix*vec4(q,1.)).xyz;
        vec3 side=cross(eye,normalMatrix*tangent);
        eye+=side*inversesqrt(max(.00001,dot(side,side)))*position.y*width;
        gl_Position=projectionMatrix*vec4(eye,1.);

        vec3 N=normalize(mat3(modelMatrix)*n);
        vec3 T=normalize(mat3(modelMatrix)*tangent);
        vec3 V=normalize(cameraPosition-(modelMatrix*vec4(q,1.)).xyz);
        vec3 sun=normalize(vec3(.77,.81,-.47));
        vec3 fill=normalize(vec3(-.47,.61,.83));
        float back=smoothstep(-.33,.92,dot(N,sun));
        float front=smoothstep(-.36,.81,dot(N,fill));
        float rim=pow(1.-abs(dot(V,N)),2.36);
        float halo=smoothstep(-.05,.82,dot(N,sun))*(1.-smoothstep(.04,.58,abs(dot(N,V))));
        float glint=silk(T,normalize(sun+V),21.);
        float sheen=silk(T,normalize(fill+V),8.);
        float lightThrough=pow(max(0.,-dot(sun,V)),2.);
        vec3 window=vec3(1.,.86,.66);
        vec3 light=vec3(.575,.576,.57)*(.98+.195*N.y)+vec3(.28,.285,.293)*front;
        light+=window*(.454*back+.071*sheen*front+.159*glint*back);
        light+=window*(.092+.64*back+.29*lightThrough)*rim*(.61+.98*t);
        float cover=.716+.446*t+.082*down+.033*guard;
        float value=(1.+.184*a+.131*b+.09*lock+.077*fine.y)*cover*(1.-shade);
        #if defined(BODY) || defined(TAIL)
          value*=.377+.637*smoothstep(.01,.315,p.y);
        #endif
        // Cream underfur, scattered silver-brown tips and pale guard hairs.
        base*=vec3(1.014,1.024,1.036);
        base*=1.-darkTips*guard*step(-.16,b)*smoothstep(.12,.825,t)*(1.-.72*halo);
        base*=1.-.22*step(.86,axis.w)*smoothstep(.16,.95,t);
        #ifdef FACE
          // A few pale longer hairs sit above the brow and down the cheeks.
          float silver=step(.83,pigment.w)*smoothstep(.17,.64,abs(p.x));
          base=mix(base,vec3(.944,.83,.70),silver*.35*t);
        #endif
        // At grazing angles sunlight shines through the tips of the coat.
        vec3 rgb=base*light*value + window*(.032*glint*back+.011*sheen*front)*t;
        rgb+=window*halo*(.063+.23*t)*smoothstep(.04,.42,base.r);
        float lum=max(rgb.r,max(rgb.g,rgb.b));
        float excess=max(0.,lum-.81);
        rgb*=1.-excess*excess/((excess+.57)*max(.01,lum));
        float alpha=1.-(.49+.28*guard)*smoothstep(.38,1.,t);
        tint=vec4(rgb,alpha);
      }`,fragmentShader:`
      varying vec4 tint;
      void main(){
        gl_FragColor=tint;
        #include <colorspace_fragment>
      }`}),M=new u(O,j);return M.renderOrder=1,M.frustumCulled=!1,M.name=e.name+`Fur`,e.add(M),O.instanceCount}var S=`/_astro/contact.BhYamT2d.png`;async function ae(){let e=await new g().loadAsync(S),t=new u(new m(12.8,12.8),new l({transparent:!0,alphaMap:e,color:2626824,opacity:.946,depthWrite:!1}));return t.rotation.x=-Math.PI/2,t.position.set(1.4,0,.4),t}async function C(t){let i=new URLSearchParams(location.search),a=i.get(`pass`),c=a===`wire`||a===`clay`||a===`skin`?a:`final`,l=i.has(`t`),p=matchMedia(`(prefers-reduced-motion: reduce)`).matches,m=t.closest(`main`),h=document.querySelector(`dialog`),g=e=>document.getElementById(e),S=(e,t,n)=>{let r=g(e);r.setAttribute(`aria-label`,t),r.title=t,r.querySelector(`path`).setAttribute(`d`,n)},C=new y({canvas:t,alpha:!0,antialias:!0,preserveDrawingBuffer:i.has(`t`)}),w=new te,T=new v(11.27,1,.1,75),[{scene:E},D]=await Promise.all([new x().loadAsync(t.dataset.cat),ae()]);w.add(E),w.add(D);let O=new d(16770237,1.22);O.position.set(4,5,-3);let k=new d(16775930,1.05);k.position.set(-1,3,4),w.add(O,k,new e(16775930,16769488,2.16)),E.traverse(e=>{e instanceof u&&(c===`wire`||c===`clay`)&&(e.material=new o({color:c===`wire`?7422766:12826798,wireframe:c===`wire`}))});let A=E.getObjectByName(`Head`),j=E.getObjectByName(`Body`),M=A.matrix.clone().invert(),N=new r(new n);j.material=j.material.clone(),j.material.onBeforeCompile=e=>{e.uniforms.neck=N,e.vertexShader=ne+e.vertexShader.replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
      objectNormal=mat3(bend(position))*objectNormal;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      transformed=(bend(position)*vec4(transformed,1.)).xyz;`)};let P=new r(0),F=new r(0),oe=E.getObjectByName(`Whiskers`),se=0;if((c===`final`||c===`skin`)&&(A.material=A.material.clone(),A.material.onBeforeCompile=e=>{e.uniforms.lid=P,e.uniforms.jaw=F;let t=`varying vec3 localEye, gaze, lidSurface;
`;e.vertexShader=t+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
        localEye = position;
        lidSurface = transformed;
        gaze = -mvPosition.xyz * mat3(modelViewMatrix);`),e.fragmentShader=`uniform float lid, jaw;
`+t+re+e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
          // The eyelid moves across the cornea. Sample the iris at the
          // *visible* height so the original catchlight is occluded, never
          // squeezed into a shiny stripe between the lids.
          if(localEye.z>.49 && abs(localEye.y)<.145 && lid>.001){
            float dx=abs(localEye.x)-.31;
            vec2 p=vec2(dx/.125,(localEye.y-.11*dx)/.101);
            float mask=1.-smoothstep(.84,1.13,length(p));
            vec2 texel=vec2(textureSize(map,0));
            vec2 under=vMapUv - vec2(0.,400.*(lidSurface.y-localEye.y))/texel;
            vec3 iris=textureLod(map,under,.22).rgb;
            float shade=smoothstep(.23,.86,lid);
            iris*=1.-.4*shade;
            iris=min(iris,vec3(mix(.98,.092,shade)));
            iris=mix(iris,vec3(.052,.03,.019),smoothstep(.85,1.,lid));
            diffuseColor.rgb=mix(diffuseColor.rgb,iris,mask*smoothstep(0.,.23,lid));
          }
          diffuseColor.rgb=lipPigment(map,localEye,lidSurface,jaw,diffuseColor.rgb);`).replace(`#include <opaque_fragment>`,`if(localEye.z>.49 && abs(localEye.y)<.14) {
          float side=sign(localEye.x);
          float dx=abs(localEye.x)-.31;
          vec2 st=vec2(dx*side/.117,(localEye.y-.11*dx)/.091);
          float r=length(st);
          float lens=(1.-smoothstep(.77,.99,r))*(1.-smoothstep(.04,.57,lid));
          vec3 n=normalize(vec3(st*vec2(.62,.47)+vec2(side*.081,.02),1.));
          vec3 ray=reflect(-normalize(gaze),n);
          vec2 window=ray.xy-vec2(.405,.38);
          float light=exp(-dot(window,window)*19.)*.055+
                      exp(-dot(window,window)*235.)*.47;
          float iris=smoothstep(.39,.67,length(st*vec2(1.,.74)));
          float fibres=sin(atan(st.y,st.x)*93.+sin(st.y*17.));
          outgoingLight+=lens*iris*(.69-.36*st.y)*(.96+.24*fibres)*vec3(.023,.033,.012);
          outgoingLight+=lens*light*vec3(1.,.98,.89)*smoothstep(.32,.55,ray.z);
        }
        #include <opaque_fragment>`)}),c===`final`)for(let e of[`Head`,`Body`,`Tail`,`EarL`,`EarR`])se+=ie(E.getObjectByName(e),(e===`Body`?12500:e===`Head`?27400:18100)*(matchMedia(`(pointer:coarse)`).matches?.56:1),N,P,F);let ce=E.getObjectByName(`EarL`),le=E.getObjectByName(`EarR`),ue=new b(-.66,.39,.29),de=new b(.66,.39,.29);function fe(e,t,n){e.rotation.z=n,e.position.copy(t).applyQuaternion(e.quaternion).negate().add(t)}let pe=E.getObjectByName(`Tail`),I=new ee;I.position.set(3.056,.55,-1.689),E.add(I),I.attach(pe);let me=matchMedia(`(min-aspect-ratio: 6/5)`),L=_.clamp,he=_.lerp,R=_.smoothstep,z=e=>{let t=Number(i.get(e));return Number.isFinite(t)?t:0},B={yaw:z(`angle`)*Math.PI/180,pitch:l&&i.has(`pitch`)?L(z(`pitch`),.022,1.06):.2,scale:i.get(`view`)===`detail`?2.13:1},V={...B},H=z(`t`),U=p,W=l&&i.has(`pet`),G=W?L(z(`pet`),0,3):10,ge=0,_e=!1,K=!0,q=new b,ve=[];E.updateMatrixWorld(!0);for(let e of[`Body`,`EarL`,`EarR`,`Tail`,`Head`]){let t=E.getObjectByName(e),n=t.geometry.getAttribute(`position`);for(let r=0;r<n.count;r+=e===`Tail`?13:87)ve.push(new b().fromBufferAttribute(n,r).applyMatrix4(t.matrixWorld))}function ye(e,t,n){let r=Math.sin(e),i=Math.cos(e),a=Math.sin(t),o=Math.cos(t),s=0,c=0,l=0;for(let e of ve){let t=e.x-1.76,n=e.y-1.57,u=e.z+.25,d=t*r+u*i,f=30/(30-n*a-d*o);l=Math.max(l,Math.abs(f*(t*i-u*r))),s=Math.max(s,f*(n*o-d*a)),c=Math.max(c,f*(d*a-n*o))}let u=n?.39:.239,d=n?Math.max(5.92,10.25/T.aspect):Math.max(8.55,7.22/T.aspect),f=Math.max(d,(s+c+.32)/(2*u),(l+.16)/((n?.357:.492)*T.aspect));return{height:f,lift:L(0,(c+.16)/f-u,u-(s+.16)/f)}}function J(){let e=t.clientWidth,n=t.clientHeight;C.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(34e5/(e*n)))),C.setSize(e,n,!1),T.aspect=e/n,K=!0,Y()}function be(){let{yaw:e,pitch:n,scale:r}=V,i=t.clientWidth,a=t.clientHeight,o=me.matches,s=R(r,1,2.13),c=R(r,1,1.53),{height:l,lift:u}=ye(e,n,o),d=Math.max(2.94,2.75/T.aspect),f=he(l,d,s)/(r<1?r:Math.max(1,r/2.13));q.set(1.76,1.57,-.25).lerp(new b(0,2.465,.2),s);let p=he(30,15,s);T.fov=360*Math.atan(f/(2*p))/Math.PI,T.position.setFromSphericalCoords(p,Math.PI/2-n,e).add(q),T.lookAt(q),T.setViewOffset(i,a,o?-.135*i*(1-c):0,a*((o?0:-.078*(1-c)-.039*s)+u*(1-s)),i,a),T.updateProjectionMatrix(),m.toggleAttribute(`data-close`,r>1.12)}function xe(){let e=R(G,0,.72)*(1-R(G,1.18,2.62)),t=R(G,.09,.89)*(1-R(G,1.11,2.43)),n=R(G,.024,.412)*(1-R(G,1.43,2.19)),r=Math.sin(H*1.79),i=Math.exp(-(((H%6.4-3)/.145)**2));A.morphTargetInfluences[0]=P.value=Math.max(i,n);let a=H%17.6;F.value=Math.max(R(G,.012,.445)*(1-R(G,1.76,2.51)),R(a,5.75,6.59)*(1-R(a,12.95,13.9))),A.morphTargetInfluences[A.morphTargetDictionary.CloseJaw]=F.value,oe.morphTargetInfluences[0]=R(G,.08,.82)*(1-R(G,1.29,2.61)),A.rotation.set(-.2+.009*r-.096*e,.081+.024*Math.sin(H*.71)+.069*t,-.008+.021*Math.sin(H*.43)-.109*t,`YXZ`),A.position.set(.071*t,2.465+.012*r+.045*e-.026*t,.044*t),j.scale.y=1+.007*r,A.updateMatrix(),j.updateMatrix(),N.value.copy(j.matrix).invert().multiply(A.matrix).multiply(M);let o=Math.exp(-(((H%10-6)/.16)**2));fe(ce,ue,.084*o+.072*t),fe(le,de,-.041*e),I.rotation.y=.017*Math.sin(H*1.3)+.048*t}function Y(){_e||document.hidden||h.open||(_e=!0,requestAnimationFrame(Se))}function Se(e){if(_e=!1,h.open||document.hidden)return;let t=Math.min(.075,(e-ge)/1e3),n=Math.abs(V.scale-B.scale)+Math.abs(V.yaw-B.yaw)+Math.abs(V.pitch-B.pitch)>1e-4;if(!n&&!K&&!l&&t<1/32)return Y();if(ge=e,!l&&!U&&(H+=t),!p&&!W&&(G+=t),n||K){let e=p?1:1-Math.exp(-t*12);for(let t of[`scale`,`yaw`,`pitch`]){let n=he(V[t],B[t],e);V[t]=Math.abs(n-B[t])<1e-4?B[t]:n}be()}K=!1,xe(),C.render(w,T),(!U&&!l||n||!W&&G<2.68)&&Y()}function Ce(){W=!1,G=p?10:0,Math.cos(B.yaw)<.24&&(B.yaw=Math.round(B.yaw/(Math.PI*2))*Math.PI*2);let e=m.querySelector(`.heart`),t=new b(.81,3.4,.21).project(T);e.style.left=L((t.x+1)*50,4,91)+`%`,e.style.top=L((1-t.y)*50,11,78)+`%`,e.animate(p?[{opacity:.9},{opacity:0}]:[{opacity:0,transform:`scale(.4)`},{opacity:1,offset:.26,transform:`translateY(-15px) scale(1.15) rotate(12deg)`},{opacity:0,transform:`translate(12px,-70px) scale(.85) rotate(18deg)`}],{duration:1800}),Y()}function X(e){B.scale=L(e,.8,2.85),B.scale>1.42?S(`detail`,`看全身`,`M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5M7 10.5h7`):S(`detail`,`看看脸`,`M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5M7 10.5h7m-3.5-3.5v7`),Y()}function we(e=1){B.yaw=Math.round(B.yaw/(Math.PI*2))*Math.PI*2,B.pitch=.2,X(e)}function Z(e,t){B.yaw-=e,B.pitch=L(B.pitch+t,.022,1.06),Y()}function Te(){m.toggleAttribute(`data-paused`,U||l),U?S(`pause`,`继续动作`,`M6 4l13 8-13 8Z`):S(`pause`,`暂停动作`,`M8 5v14m8-14v14`)}g(`home`).onclick=()=>we(),g(`detail`).onclick=()=>we(B.scale>1.42?1:2.13),g(`pet`).onclick=Ce,g(`pause`).onclick=()=>{U=!U,Te(),Y()},g(`expand`).hidden=!document.fullscreenEnabled,g(`expand`).onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),document.addEventListener(`fullscreenchange`,()=>{document.fullscreenElement?S(`expand`,`退出全屏`,`M9 4v5H4m16 0h-5V4M9 20v-5H4m16 0h-5v5`):S(`expand`,`全屏`,`M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5`)});let Q=new Map,Ee=0,De=0,$=!1;function Oe(){let[e,t]=Q.values();return Math.max(1,e.distanceTo(t))}t.onpointerdown=e=>{e.button===0&&(t.setPointerCapture(e.pointerId),Q.set(e.pointerId,new s(e.clientX,e.clientY)),Ee=e.clientX,De=e.clientY,$=Q.size===1)},t.onpointermove=e=>{let n=Q.get(e.pointerId);if(!n)return;let r=Q.size===2?Oe():0,i=e.clientX-n.x,a=e.clientY-n.y;n.set(e.clientX,e.clientY),Math.hypot(Ee-n.x,De-n.y)>5&&($=!1),r?X(B.scale*Oe()/r):!$&&Q.size===1&&Z(i*5/t.clientWidth,a*2.2/t.clientHeight)},t.onpointerup=e=>{if($&&Q.has(e.pointerId)){let n=new s(2*e.clientX/t.clientWidth-1,1-2*e.clientY/t.clientHeight),r=new f;r.setFromCamera(n,T),r.intersectObjects([A,j,ce,le,pe],!1).length&&Ce()}Q.delete(e.pointerId),$=!1},t.onlostpointercapture=t.onpointercancel=e=>{Q.delete(e.pointerId),$=!1},t.addEventListener(`wheel`,e=>{e.preventDefault(),X(B.scale*Math.exp(-e.deltaY*(e.deltaMode===1?.04:.0018)))},{passive:!1}),t.onkeydown=e=>{let t={ArrowLeft:()=>Z(-.18,0),ArrowRight:()=>Z(.18,0),ArrowDown:()=>Z(0,-.09),ArrowUp:()=>Z(0,.09),"+":()=>X(B.scale*1.16),"=":()=>X(B.scale*1.16),"-":()=>X(B.scale/1.16),Home:()=>we()," ":Ce};Object.hasOwn(t,e.key)&&(e.preventDefault(),t[e.key]())},window.addEventListener(`resize`,J),h.addEventListener(`close`,Y),document.addEventListener(`visibilitychange`,Y),t.addEventListener(`webglcontextlost`,()=>m.setAttribute(`data-fallback`,``)),t.addEventListener(`webglcontextrestored`,()=>{m.removeAttribute(`data-fallback`),J()}),Te(),g(`pause`).hidden=l,X(B.scale),J(),be(),xe(),C.render(w,T),Object.assign(window,{__frameReady:!0,__sceneQA:{ok:A.morphTargetDictionary?.Blink===0&&A.morphTargetDictionary?.CloseJaw===1&&oe.morphTargetDictionary?.Relax===0&&(c===`wire`?C.info.render.lines:C.info.render.triangles)>1e5,lines:C.info.render.lines,strands:se,triangles:C.info.render.triangles,calls:C.info.render.calls,width:t.width,height:t.height}})}export{C as visit};