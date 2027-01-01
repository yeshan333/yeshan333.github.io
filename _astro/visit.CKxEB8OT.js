import{$ as e,Bt as t,Ct as n,Ft as r,J as i,M as a,Mt as o,O as s,Rt as c,S as l,St as u,X as d,Y as f,Z as p,ct as m,k as h,lt as g,t as _,v,vt as y,w as b,x,zt as S}from"./three.module.BJdAIfs3.js";import{t as C}from"./GLTFLoader.inzr2_ji.js";var ee=`
  uniform mat4 neck;
  mat4 bend(vec3 p) {
    float height = p.y + .42*p.z - .66*max(0.,p.x-.87);
    float w = smoothstep(1.16,1.78,height);
    return (1.-w)*mat4(1.) + w*neck;
  }
`,te=`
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
`;function w(e,t,i,o,c){let l=e.geometry,{position:u,normal:f,uv:p,color:m,_groom:g}=l.attributes,_=l.index.array,v=e.name===`Head`,y=e.name.startsWith(`Ear`),b=e.name===`Tail`,S=v&&l.morphAttributes.position?.[e.morphTargetDictionary.Blink],C=v&&l.morphAttributes.position?.[e.morphTargetDictionary.CloseJaw];if(!g||v&&(!S||!C||!l.morphTargetsRelative))throw Error(`Missing groom data or facial offsets for `+e.name);let w=5712,T=()=>(w=Math.imul(w,1664525)+1013904223>>>0)/4294967296,ne=new r,E=new Uint16Array(_.length/3),D=0;for(let e=0;e<_.length;e+=3)ne.setFromAttributeAndIndices(u,_[e],_[e+1],_[e+2]),D+=E[e/3]=Math.floor(t*ne.getArea()+T());let O=v?20:16,k=new Float32Array(D*O),A=0;for(let e=0;e<_.length;e+=3){let t=_[e],n=_[e+1],r=_[e+2];for(let i=0;i<E[e/3];i++){let e=Math.sqrt(T()),i=1-e,a=T()*e,o=e-a,s=(e,s)=>i*e.getComponent(t,s)+a*e.getComponent(n,s)+o*e.getComponent(r,s),c=s(u,0),l=s(u,1),d=s(u,2),h=s(g,0),_=s(g,1),b=s(g,2);if(!(h*h+_*_+b*b<36e-6||!v&&!y&&l<.018)){k[A++]=c,k[A++]=l,k[A++]=d,k[A++]=T();for(let e=0;e<3;e++)k[A++]=s(f,e);k[A++]=T(),k[A++]=h,k[A++]=_,k[A++]=b,k[A++]=T(),k[A++]=s(p||m,0),k[A++]=s(p||m,1),k[A++]=p?m?s(m,0):1:s(m,2),k[A++]=T(),S&&C&&(k[A++]=s(S,1),k[A++]=s(S,2),k[A++]=s(C,1),k[A++]=s(C,2))}}}let j=new s,M=new h(k.subarray(0,A),O),N=[`root`,`axis`,`comb`,`pigment`];v&&N.push(`expression`),N.forEach((e,t)=>j.setAttribute(e,new a(M,4,4*t))),j.instanceCount=A/O,j.setAttribute(`position`,new x([0,-1,0,0,1,0,.48,-.69,0,.48,.69,0,1,0,0],3)),j.setIndex([0,1,2,2,1,3,2,3,4]);let P=new n({side:2,transparent:!0,depthWrite:!0,forceSinglePass:!0,defines:{[v?`FACE`:y?`EAR`:b?`TAIL`:`BODY`]:1},uniforms:{neck:i,lid:o,jaw:c,marking:{value:e.material.map}},vertexShader:`
      ${ee}
      attribute vec4 root,axis,comb,pigment;
      #ifdef FACE
        attribute vec4 expression;
        uniform float lid,jaw;
        ${te}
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
      }`}),F=new d(j,P);return F.renderOrder=1,F.frustumCulled=!1,F.name=e.name+`Fur`,e.add(F),j.instanceCount}var T=`/_astro/contact.BhYamT2d.png`;async function ne(){let e=await new o().loadAsync(T),t=new d(new g(12.8,12.8),new p({transparent:!0,alphaMap:e,color:2626824,opacity:.946,depthWrite:!1}));return t.rotation.x=-Math.PI/2,t.position.set(1.4,0,.4),t}async function E(n){let r=new URLSearchParams(location.search),a=r.get(`pass`),o=a===`wire`||a===`clay`||a===`skin`?a:`final`,s=r.has(`t`),p=matchMedia(`(prefers-reduced-motion: reduce)`).matches,h=n.closest(`main`),g=document.querySelector(`dialog`),x=e=>document.getElementById(e),T=(e,t,n)=>{let r=x(e);r.setAttribute(`aria-label`,t),r.title=t,r.querySelector(`path`).setAttribute(`d`,n)},E=new _({canvas:n,alpha:!0,antialias:!0,preserveDrawingBuffer:r.has(`t`)}),D=new u,O=new m(11.27,1,.1,75),[{scene:k},A]=await Promise.all([new C().loadAsync(n.dataset.cat),ne()]);D.add(k),D.add(A);let j=new v(16770237,1.22);j.position.set(4,5,-3);let M=new v(16775930,1.05);M.position.set(-1,3,4),D.add(j,M,new b(16775930,16769488,2.16)),k.traverse(t=>{t instanceof d&&(o===`wire`||o===`clay`)&&(t.material=new e({color:o===`wire`?7422766:12826798,wireframe:o===`wire`}))});let N=k.getObjectByName(`Head`),P=k.getObjectByName(`Body`),F=N.matrix.clone().invert(),I=new c(new f);P.material=P.material.clone(),P.material.onBeforeCompile=e=>{e.uniforms.neck=I,e.vertexShader=ee+e.vertexShader.replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
      objectNormal=mat3(bend(position))*objectNormal;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      transformed=(bend(position)*vec4(transformed,1.)).xyz;`)};let re=new c(0),L=new c(0),ie=k.getObjectByName(`Whiskers`),ae=0;if((o===`final`||o===`skin`)&&(N.material=N.material.clone(),N.material.onBeforeCompile=e=>{e.uniforms.lid=re,e.uniforms.jaw=L;let t=`varying vec3 localEye, gaze, lidSurface;
`;e.vertexShader=t+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
        localEye = position;
        lidSurface = transformed;
        gaze = -mvPosition.xyz * mat3(modelViewMatrix);`),e.fragmentShader=`uniform float lid, jaw;
`+t+te+e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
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
        #include <opaque_fragment>`)}),o===`final`)for(let e of[`Head`,`Body`,`Tail`,`EarL`,`EarR`])ae+=w(k.getObjectByName(e),(e===`Body`?12500:e===`Head`?27400:18100)*(matchMedia(`(pointer:coarse)`).matches?.56:1),I,re,L);let oe=k.getObjectByName(`EarL`),se=k.getObjectByName(`EarR`),ce=new t(-.66,.39,.29),le=new t(.66,.39,.29);function ue(e,t,n){e.rotation.z=n,e.position.copy(t).applyQuaternion(e.quaternion).negate().add(t)}let de=k.getObjectByName(`Tail`),R=new l;R.position.set(3.056,.55,-1.689),k.add(R),R.attach(de);let fe=matchMedia(`(min-aspect-ratio: 6/5)`),z=i.clamp,pe=i.lerp,B=i.smoothstep,V=e=>{let t=Number(r.get(e));return Number.isFinite(t)?t:0},H={yaw:V(`angle`)*Math.PI/180,pitch:s&&r.has(`pitch`)?z(V(`pitch`),.022,1.06):.2,scale:r.get(`view`)===`detail`?2.13:1},U={...H},W=V(`t`),G=p,K=s&&r.has(`pet`),q=K?z(V(`pet`),0,3):10,me=0,he=!1,J=!0,ge=new t,_e=[];k.updateMatrixWorld(!0);for(let e of[`Body`,`EarL`,`EarR`,`Tail`,`Head`]){let n=k.getObjectByName(e),r=n.geometry.getAttribute(`position`);for(let i=0;i<r.count;i+=e===`Tail`?13:87)_e.push(new t().fromBufferAttribute(r,i).applyMatrix4(n.matrixWorld))}function ve(e,t,n){let r=Math.sin(e),i=Math.cos(e),a=Math.sin(t),o=Math.cos(t),s=0,c=0,l=0;for(let e of _e){let t=e.x-1.76,n=e.y-1.57,u=e.z+.25,d=t*r+u*i,f=30/(30-n*a-d*o);l=Math.max(l,Math.abs(f*(t*i-u*r))),s=Math.max(s,f*(n*o-d*a)),c=Math.max(c,f*(d*a-n*o))}let u=n?.39:.239,d=n?Math.max(5.92,10.25/O.aspect):Math.max(8.55,7.22/O.aspect),f=Math.max(d,(s+c+.32)/(2*u),(l+.16)/((n?.357:.492)*O.aspect));return{height:f,lift:z(0,(c+.16)/f-u,u-(s+.16)/f)}}function ye(){let e=n.clientWidth,t=n.clientHeight;E.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(34e5/(e*t)))),E.setSize(e,t,!1),O.aspect=e/t,J=!0,Y()}function be(){let{yaw:e,pitch:r,scale:i}=U,a=n.clientWidth,o=n.clientHeight,s=fe.matches,c=B(i,1,2.13),l=B(i,1,1.53),{height:u,lift:d}=ve(e,r,s),f=Math.max(2.94,2.75/O.aspect),p=pe(u,f,c)/(i<1?i:Math.max(1,i/2.13));ge.set(1.76,1.57,-.25).lerp(new t(0,2.465,.2),c);let m=pe(30,15,c);O.fov=360*Math.atan(p/(2*m))/Math.PI,O.position.setFromSphericalCoords(m,Math.PI/2-r,e).add(ge),O.lookAt(ge),O.setViewOffset(a,o,s?-.135*a*(1-l):0,o*((s?0:-.078*(1-l)-.039*c)+d*(1-c)),a,o),O.updateProjectionMatrix(),h.toggleAttribute(`data-close`,i>1.12)}function xe(){let e=B(q,0,.72)*(1-B(q,1.18,2.62)),t=B(q,.09,.89)*(1-B(q,1.11,2.43)),n=B(q,.024,.412)*(1-B(q,1.43,2.19)),r=Math.sin(W*1.79),i=Math.exp(-(((W%6.4-3)/.145)**2));N.morphTargetInfluences[0]=re.value=Math.max(i,n);let a=W%17.6;L.value=Math.max(B(q,.012,.445)*(1-B(q,1.76,2.51)),B(a,5.75,6.59)*(1-B(a,12.95,13.9))),N.morphTargetInfluences[N.morphTargetDictionary.CloseJaw]=L.value,ie.morphTargetInfluences[0]=B(q,.08,.82)*(1-B(q,1.29,2.61)),N.rotation.set(-.2+.009*r-.096*e,.081+.024*Math.sin(W*.71)+.069*t,-.008+.021*Math.sin(W*.43)-.109*t,`YXZ`),N.position.set(.071*t,2.465+.012*r+.045*e-.026*t,.044*t),P.scale.y=1+.007*r,N.updateMatrix(),P.updateMatrix(),I.value.copy(P.matrix).invert().multiply(N.matrix).multiply(F);let o=Math.exp(-(((W%10-6)/.16)**2));ue(oe,ce,.084*o+.072*t),ue(se,le,-.041*e),R.rotation.y=.017*Math.sin(W*1.3)+.048*t}function Y(){he||document.hidden||g.open||(he=!0,requestAnimationFrame(Se))}function Se(e){if(he=!1,g.open||document.hidden)return;let t=Math.min(.075,(e-me)/1e3),n=Math.abs(U.scale-H.scale)+Math.abs(U.yaw-H.yaw)+Math.abs(U.pitch-H.pitch)>1e-4;if(!n&&!J&&!s&&t<1/32)return Y();if(me=e,!s&&!G&&(W+=t),!p&&!K&&(q+=t),n||J){let e=p?1:1-Math.exp(-t*12);for(let t of[`scale`,`yaw`,`pitch`]){let n=pe(U[t],H[t],e);U[t]=Math.abs(n-H[t])<1e-4?H[t]:n}be()}J=!1,xe(),E.render(D,O),(!G&&!s||n||!K&&q<2.68)&&Y()}function Ce(){K=!1,q=p?10:0,Math.cos(H.yaw)<.24&&(H.yaw=Math.round(H.yaw/(Math.PI*2))*Math.PI*2);let e=h.querySelector(`.heart`),n=new t(.81,3.4,.21).project(O);e.style.left=z((n.x+1)*50,4,91)+`%`,e.style.top=z((1-n.y)*50,11,78)+`%`,e.animate(p?[{opacity:.9},{opacity:0}]:[{opacity:0,transform:`scale(.4)`},{opacity:1,offset:.26,transform:`translateY(-15px) scale(1.15) rotate(12deg)`},{opacity:0,transform:`translate(12px,-70px) scale(.85) rotate(18deg)`}],{duration:1800}),Y()}function X(e){H.scale=z(e,.8,2.85),H.scale>1.42?T(`detail`,`看全身`,`M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5M7 10.5h7`):T(`detail`,`看看脸`,`M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5M7 10.5h7m-3.5-3.5v7`),Y()}function we(e=1){H.yaw=Math.round(H.yaw/(Math.PI*2))*Math.PI*2,H.pitch=.2,X(e)}function Z(e,t){H.yaw-=e,H.pitch=z(H.pitch+t,.022,1.06),Y()}function Te(){h.toggleAttribute(`data-paused`,G||s),G?T(`pause`,`继续动作`,`M6 4l13 8-13 8Z`):T(`pause`,`暂停动作`,`M8 5v14m8-14v14`)}x(`home`).onclick=()=>we(),x(`detail`).onclick=()=>we(H.scale>1.42?1:2.13),x(`pet`).onclick=Ce,x(`pause`).onclick=()=>{G=!G,Te(),Y()},x(`expand`).hidden=!document.fullscreenEnabled,x(`expand`).onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),document.addEventListener(`fullscreenchange`,()=>{document.fullscreenElement?T(`expand`,`退出全屏`,`M9 4v5H4m16 0h-5V4M9 20v-5H4m16 0h-5v5`):T(`expand`,`全屏`,`M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5`)});let Q=new Map,Ee=0,De=0,$=!1;function Oe(){let[e,t]=Q.values();return Math.max(1,e.distanceTo(t))}n.onpointerdown=e=>{e.button===0&&(n.setPointerCapture(e.pointerId),Q.set(e.pointerId,new S(e.clientX,e.clientY)),Ee=e.clientX,De=e.clientY,$=Q.size===1)},n.onpointermove=e=>{let t=Q.get(e.pointerId);if(!t)return;let r=Q.size===2?Oe():0,i=e.clientX-t.x,a=e.clientY-t.y;t.set(e.clientX,e.clientY),Math.hypot(Ee-t.x,De-t.y)>5&&($=!1),r?X(H.scale*Oe()/r):!$&&Q.size===1&&Z(i*5/n.clientWidth,a*2.2/n.clientHeight)},n.onpointerup=e=>{if($&&Q.has(e.pointerId)){let t=new S(2*e.clientX/n.clientWidth-1,1-2*e.clientY/n.clientHeight),r=new y;r.setFromCamera(t,O),r.intersectObjects([N,P,oe,se,de],!1).length&&Ce()}Q.delete(e.pointerId),$=!1},n.onlostpointercapture=n.onpointercancel=e=>{Q.delete(e.pointerId),$=!1},n.addEventListener(`wheel`,e=>{e.preventDefault(),X(H.scale*Math.exp(-e.deltaY*(e.deltaMode===1?.04:.0018)))},{passive:!1}),n.onkeydown=e=>{let t={ArrowLeft:()=>Z(-.18,0),ArrowRight:()=>Z(.18,0),ArrowDown:()=>Z(0,-.09),ArrowUp:()=>Z(0,.09),"+":()=>X(H.scale*1.16),"=":()=>X(H.scale*1.16),"-":()=>X(H.scale/1.16),Home:()=>we()," ":Ce};Object.hasOwn(t,e.key)&&(e.preventDefault(),t[e.key]())},window.addEventListener(`resize`,ye),g.addEventListener(`close`,Y),document.addEventListener(`visibilitychange`,Y),n.addEventListener(`webglcontextlost`,()=>h.setAttribute(`data-fallback`,``)),n.addEventListener(`webglcontextrestored`,()=>{h.removeAttribute(`data-fallback`),ye()}),Te(),x(`pause`).hidden=s,X(H.scale),ye(),be(),xe(),E.render(D,O),Object.assign(window,{__frameReady:!0,__sceneQA:{ok:N.morphTargetDictionary?.Blink===0&&N.morphTargetDictionary?.CloseJaw===1&&ie.morphTargetDictionary?.Relax===0&&(o===`wire`?E.info.render.lines:E.info.render.triangles)>1e5,lines:E.info.render.lines,strands:ae,triangles:E.info.render.triangles,calls:E.info.render.calls,width:n.width,height:n.height}})}export{E as visit};