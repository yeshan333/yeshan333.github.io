import{$ as e,C as t,G as n,I as r,M as i,N as a,P as o,S as s,W as c,_ as l,b as u,ct as d,dt as f,g as p,gt as m,ht as h,i as g,it as _,j as v,mt as y,rt as b,t as x,v as S,w as C}from"./GLTFLoader.CX32TO4X.js";var ee=`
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
`;function w(e,n,r,i,o){let c=e.geometry,{position:u,normal:d,uv:p,color:m,_groom:h}=c.attributes,g=c.index.array,v=e.name===`Head`,y=e.name.startsWith(`Ear`),b=e.name===`Tail`,x=v&&c.morphAttributes.position?.[e.morphTargetDictionary.Blink],S=v&&c.morphAttributes.position?.[e.morphTargetDictionary.CloseJaw];if(!h||v&&(!x||!S||!c.morphTargetsRelative))throw Error(`Missing groom data or facial offsets for `+e.name);let w=5712,T=()=>(w=Math.imul(w,1664525)+1013904223>>>0)/4294967296,ne=new f,E=new Uint16Array(g.length/3),D=0;for(let e=0;e<g.length;e+=3)ne.setFromAttributeAndIndices(u,g[e],g[e+1],g[e+2]),D+=E[e/3]=Math.floor(n*ne.getArea()+T());let O=v?20:16,k=new Float32Array(D*O),A=0;for(let e=0;e<g.length;e+=3){let t=g[e],n=g[e+1],r=g[e+2];for(let i=0;i<E[e/3];i++){let e=Math.sqrt(T()),i=1-e,a=T()*e,o=e-a,s=(e,s)=>i*e.getComponent(t,s)+a*e.getComponent(n,s)+o*e.getComponent(r,s),c=s(u,0),l=s(u,1),f=s(u,2),g=s(h,0),_=s(h,1),b=s(h,2);if(!(g*g+_*_+b*b<36e-6||!v&&!y&&l<.018)){k[A++]=c,k[A++]=l,k[A++]=f,k[A++]=T();for(let e=0;e<3;e++)k[A++]=s(d,e);k[A++]=T(),k[A++]=g,k[A++]=_,k[A++]=b,k[A++]=T(),k[A++]=s(p||m,0),k[A++]=s(p||m,1),k[A++]=p?m?s(m,0):1:s(m,2),k[A++]=T(),x&&S&&(k[A++]=s(x,1),k[A++]=s(x,2),k[A++]=s(S,1),k[A++]=s(S,2))}}}let j=new s,M=new t(k.subarray(0,A),O),N=[`root`,`axis`,`comb`,`pigment`];v&&N.push(`expression`),N.forEach((e,t)=>j.setAttribute(e,new C(M,4,4*t))),j.instanceCount=A/O,j.setAttribute(`position`,new l([0,-1,0,0,1,0,.48,-.69,0,.48,.69,0,1,0,0],3)),j.setIndex([0,1,2,2,1,3,2,3,4]);let P=new _({side:2,transparent:!0,depthWrite:!0,forceSinglePass:!0,defines:{[v?`FACE`:y?`EAR`:b?`TAIL`:`BODY`]:1},uniforms:{neck:r,lid:i,jaw:o,marking:{value:e.material.map}},vertexShader:`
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
      }`}),F=new a(j,P);return F.renderOrder=1,F.frustumCulled=!1,F.name=e.name+`Fur`,e.add(F),j.instanceCount}var T=`/_astro/contact.BhYamT2d.png`;async function ne(){let e=await new d().loadAsync(T),t=new a(new n(12.8,12.8),new o({transparent:!0,alphaMap:e,color:2626824,opacity:.946,depthWrite:!1}));return t.rotation.x=-Math.PI/2,t.position.set(1.4,0,.4),t}async function E(t){let n=new URLSearchParams(location.search),o=n.get(`pass`),s=o===`wire`||o===`clay`||o===`skin`?o:`final`,l=n.has(`t`),d=matchMedia(`(prefers-reduced-motion: reduce)`).matches,f=t.closest(`main`),_=document.querySelector(`dialog`),C=e=>document.getElementById(e),T=(e,t,n)=>{let r=C(e);r.setAttribute(`aria-label`,t),r.title=t,r.querySelector(`path`).setAttribute(`d`,n)},E=new g({canvas:t,alpha:!0,antialias:!0,preserveDrawingBuffer:n.has(`t`)}),D=new b,O=new c(11.27,1,.1,75),[{scene:k},A]=await Promise.all([new x().loadAsync(t.dataset.cat),ne()]);D.add(k),D.add(A);let j=new p(16770237,1.22);j.position.set(4,5,-3);let M=new p(16775930,1.05);M.position.set(-1,3,4),D.add(j,M,new u(16775930,16769488,2.16)),k.traverse(e=>{e instanceof a&&(s===`wire`||s===`clay`)&&(e.material=new r({color:s===`wire`?7422766:12826798,wireframe:s===`wire`}))});let N=k.getObjectByName(`Head`),P=k.getObjectByName(`Body`),F=N.matrix.clone().invert(),re=new y(new i);P.material=P.material.clone(),P.material.onBeforeCompile=e=>{e.uniforms.neck=re,e.vertexShader=ee+e.vertexShader.replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
      objectNormal=mat3(bend(position))*objectNormal;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      transformed=(bend(position)*vec4(transformed,1.)).xyz;`)};let ie=new y(0),I=new y(0),ae=k.getObjectByName(`Whiskers`),oe=0;if((s===`final`||s===`skin`)&&(N.material=N.material.clone(),N.material.onBeforeCompile=e=>{e.uniforms.lid=ie,e.uniforms.jaw=I;let t=`varying vec3 localEye, gaze, lidSurface;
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
        #include <opaque_fragment>`)}),s===`final`)for(let e of[`Head`,`Body`,`Tail`,`EarL`,`EarR`])oe+=w(k.getObjectByName(e),(e===`Body`?12500:e===`Head`?27400:18100)*(matchMedia(`(pointer:coarse)`).matches?.56:1),re,ie,I);let se=k.getObjectByName(`EarL`),ce=k.getObjectByName(`EarR`),le=new m(-.66,.39,.29),ue=new m(.66,.39,.29);function de(e,t,n){e.rotation.z=n,e.position.copy(t).applyQuaternion(e.quaternion).negate().add(t)}let fe=k.getObjectByName(`Tail`),L=new S;L.position.set(3.056,.55,-1.689),k.add(L),L.attach(fe);let pe=matchMedia(`(min-aspect-ratio: 6/5)`),R=v.clamp,me=v.lerp,z=v.smoothstep,B=e=>{let t=Number(n.get(e));return Number.isFinite(t)?t:0},V={yaw:B(`angle`)*Math.PI/180,pitch:l&&n.has(`pitch`)?R(B(`pitch`),.022,1.06):.2,scale:n.get(`view`)===`detail`?2.13:1},H={...V},U=B(`t`),W=d,G=l&&n.has(`pet`),K=G?R(B(`pet`),0,3):10,he=0,q=!1,J=!0,ge=new m,_e=[];k.updateMatrixWorld(!0);for(let e of[`Body`,`EarL`,`EarR`,`Tail`,`Head`]){let t=k.getObjectByName(e),n=t.geometry.getAttribute(`position`);for(let r=0;r<n.count;r+=e===`Tail`?13:87)_e.push(new m().fromBufferAttribute(n,r).applyMatrix4(t.matrixWorld))}function ve(e,t,n){let r=Math.sin(e),i=Math.cos(e),a=Math.sin(t),o=Math.cos(t),s=0,c=0,l=0;for(let e of _e){let t=e.x-1.76,n=e.y-1.57,u=e.z+.25,d=t*r+u*i,f=30/(30-n*a-d*o);l=Math.max(l,Math.abs(f*(t*i-u*r))),s=Math.max(s,f*(n*o-d*a)),c=Math.max(c,f*(d*a-n*o))}let u=n?.39:.239,d=n?Math.max(5.92,10.25/O.aspect):Math.max(8.55,7.22/O.aspect),f=Math.max(d,(s+c+.32)/(2*u),(l+.16)/((n?.357:.492)*O.aspect));return{height:f,lift:R(0,(c+.16)/f-u,u-(s+.16)/f)}}function ye(){let e=t.clientWidth,n=t.clientHeight;E.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(34e5/(e*n)))),E.setSize(e,n,!1),O.aspect=e/n,J=!0,Y()}function be(){let{yaw:e,pitch:n,scale:r}=H,i=t.clientWidth,a=t.clientHeight,o=pe.matches,s=z(r,1,2.13),c=z(r,1,1.53),{height:l,lift:u}=ve(e,n,o),d=Math.max(2.94,2.75/O.aspect),p=me(l,d,s)/(r<1?r:Math.max(1,r/2.13));ge.set(1.76,1.57,-.25).lerp(new m(0,2.465,.2),s);let h=me(30,15,s);O.fov=360*Math.atan(p/(2*h))/Math.PI,O.position.setFromSphericalCoords(h,Math.PI/2-n,e).add(ge),O.lookAt(ge),O.setViewOffset(i,a,o?-.135*i*(1-c):0,a*((o?0:-.078*(1-c)-.039*s)+u*(1-s)),i,a),O.updateProjectionMatrix(),f.toggleAttribute(`data-close`,r>1.12)}function xe(){let e=z(K,0,.72)*(1-z(K,1.18,2.62)),t=z(K,.09,.89)*(1-z(K,1.11,2.43)),n=z(K,.024,.412)*(1-z(K,1.43,2.19)),r=Math.sin(U*1.79),i=Math.exp(-(((U%6.4-3)/.145)**2));N.morphTargetInfluences[0]=ie.value=Math.max(i,n);let a=U%17.6;I.value=Math.max(z(K,.012,.445)*(1-z(K,1.76,2.51)),z(a,5.75,6.59)*(1-z(a,12.95,13.9))),N.morphTargetInfluences[N.morphTargetDictionary.CloseJaw]=I.value,ae.morphTargetInfluences[0]=z(K,.08,.82)*(1-z(K,1.29,2.61)),N.rotation.set(-.2+.009*r-.096*e,.081+.024*Math.sin(U*.71)+.069*t,-.008+.021*Math.sin(U*.43)-.109*t,`YXZ`),N.position.set(.071*t,2.465+.012*r+.045*e-.026*t,.044*t),P.scale.y=1+.007*r,N.updateMatrix(),P.updateMatrix(),re.value.copy(P.matrix).invert().multiply(N.matrix).multiply(F);let o=Math.exp(-(((U%10-6)/.16)**2));de(se,le,.084*o+.072*t),de(ce,ue,-.041*e),L.rotation.y=.017*Math.sin(U*1.3)+.048*t}function Y(){q||document.hidden||_.open||(q=!0,requestAnimationFrame(Se))}function Se(e){if(q=!1,_.open||document.hidden)return;let t=Math.min(.075,(e-he)/1e3),n=Math.abs(H.scale-V.scale)+Math.abs(H.yaw-V.yaw)+Math.abs(H.pitch-V.pitch)>1e-4;if(!n&&!J&&!l&&t<1/32)return Y();if(he=e,!l&&!W&&(U+=t),!d&&!G&&(K+=t),n||J){let e=d?1:1-Math.exp(-t*12);for(let t of[`scale`,`yaw`,`pitch`]){let n=me(H[t],V[t],e);H[t]=Math.abs(n-V[t])<1e-4?V[t]:n}be()}J=!1,xe(),E.render(D,O),(!W&&!l||n||!G&&K<2.68)&&Y()}function Ce(){G=!1,K=d?10:0,Math.cos(V.yaw)<.24&&(V.yaw=Math.round(V.yaw/(Math.PI*2))*Math.PI*2);let e=f.querySelector(`.heart`),t=new m(.81,3.4,.21).project(O);e.style.left=R((t.x+1)*50,4,91)+`%`,e.style.top=R((1-t.y)*50,11,78)+`%`,e.animate(d?[{opacity:.9},{opacity:0}]:[{opacity:0,transform:`scale(.4)`},{opacity:1,offset:.26,transform:`translateY(-15px) scale(1.15) rotate(12deg)`},{opacity:0,transform:`translate(12px,-70px) scale(.85) rotate(18deg)`}],{duration:1800}),Y()}function X(e){V.scale=R(e,.8,2.85),V.scale>1.42?T(`detail`,`看全身`,`M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5M7 10.5h7`):T(`detail`,`看看脸`,`M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5M7 10.5h7m-3.5-3.5v7`),Y()}function we(e=1){V.yaw=Math.round(V.yaw/(Math.PI*2))*Math.PI*2,V.pitch=.2,X(e)}function Z(e,t){V.yaw-=e,V.pitch=R(V.pitch+t,.022,1.06),Y()}function Te(){f.toggleAttribute(`data-paused`,W||l),W?T(`pause`,`继续动作`,`M6 4l13 8-13 8Z`):T(`pause`,`暂停动作`,`M8 5v14m8-14v14`)}C(`home`).onclick=()=>we(),C(`detail`).onclick=()=>we(V.scale>1.42?1:2.13),C(`pet`).onclick=Ce,C(`pause`).onclick=()=>{W=!W,Te(),Y()},C(`expand`).hidden=!document.fullscreenEnabled,C(`expand`).onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),document.addEventListener(`fullscreenchange`,()=>{document.fullscreenElement?T(`expand`,`退出全屏`,`M9 4v5H4m16 0h-5V4M9 20v-5H4m16 0h-5v5`):T(`expand`,`全屏`,`M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5`)});let Q=new Map,Ee=0,De=0,$=!1;function Oe(){let[e,t]=Q.values();return Math.max(1,e.distanceTo(t))}t.onpointerdown=e=>{e.button===0&&(t.setPointerCapture(e.pointerId),Q.set(e.pointerId,new h(e.clientX,e.clientY)),Ee=e.clientX,De=e.clientY,$=Q.size===1)},t.onpointermove=e=>{let n=Q.get(e.pointerId);if(!n)return;let r=Q.size===2?Oe():0,i=e.clientX-n.x,a=e.clientY-n.y;n.set(e.clientX,e.clientY),Math.hypot(Ee-n.x,De-n.y)>5&&($=!1),r?X(V.scale*Oe()/r):!$&&Q.size===1&&Z(i*5/t.clientWidth,a*2.2/t.clientHeight)},t.onpointerup=n=>{if($&&Q.has(n.pointerId)){let r=new h(2*n.clientX/t.clientWidth-1,1-2*n.clientY/t.clientHeight),i=new e;i.setFromCamera(r,O),i.intersectObjects([N,P,se,ce,fe],!1).length&&Ce()}Q.delete(n.pointerId),$=!1},t.onlostpointercapture=t.onpointercancel=e=>{Q.delete(e.pointerId),$=!1},t.addEventListener(`wheel`,e=>{e.preventDefault(),X(V.scale*Math.exp(-e.deltaY*(e.deltaMode===1?.04:.0018)))},{passive:!1}),t.onkeydown=e=>{let t={ArrowLeft:()=>Z(-.18,0),ArrowRight:()=>Z(.18,0),ArrowDown:()=>Z(0,-.09),ArrowUp:()=>Z(0,.09),"+":()=>X(V.scale*1.16),"=":()=>X(V.scale*1.16),"-":()=>X(V.scale/1.16),Home:()=>we()," ":Ce};Object.hasOwn(t,e.key)&&(e.preventDefault(),t[e.key]())},window.addEventListener(`resize`,ye),_.addEventListener(`close`,Y),document.addEventListener(`visibilitychange`,Y),t.addEventListener(`webglcontextlost`,()=>f.setAttribute(`data-fallback`,``)),t.addEventListener(`webglcontextrestored`,()=>{f.removeAttribute(`data-fallback`),ye()}),Te(),C(`pause`).hidden=l,X(V.scale),ye(),be(),xe(),E.render(D,O),Object.assign(window,{__frameReady:!0,__sceneQA:{ok:N.morphTargetDictionary?.Blink===0&&N.morphTargetDictionary?.CloseJaw===1&&ae.morphTargetDictionary?.Relax===0&&(s===`wire`?E.info.render.lines:E.info.render.triangles)>1e5,lines:E.info.render.lines,strands:oe,triangles:E.info.render.triangles,calls:E.info.render.calls,width:t.width,height:t.height}})}export{E as visit};