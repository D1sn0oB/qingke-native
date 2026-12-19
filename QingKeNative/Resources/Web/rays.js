// Integrate scattered light from the camera to the first opaque indoor surface.
function airLight(T,world){
 const u={qSlope:{value:new T.Vector2(.48,-.23)},qTint:{value:new T.Vector3(.18,.135,.076)}};
 function hook(shader){
  Object.assign(shader.uniforms,u);
  shader.vertexShader='varying vec3 qPath;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  qPath=mvPosition.xyz*mat3(viewMatrix);`);
  shader.fragmentShader='varying vec3 qPath; uniform vec2 qSlope; uniform vec3 qTint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float qLen=length(qPath);
  float qAcc=0.;
  float qDither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for (int qi=0;qi<14;qi++){
    vec3 q= cameraPosition + qPath*((float(qi)+qDither)/14.);
    float qDist=q.x+4.82;
    vec2 qPane=q.yz+qSlope*qDist;
    float qCol=abs(mod(qPane.y,2.50)-1.25);
    float qFeather=0.085+0.025*qDist;
    float qEdge=min(min(qPane.x-.96,3.11-qPane.x),min(qPane.y,10.-qPane.y));
    float qOpen=smoothstep(.0,qFeather,min(qEdge,1.14-qCol));
    qOpen*=.30+.70*smoothstep(.012,qFeather,min(qCol,abs(qPane.x-2.69)));
    qAcc+=qOpen*max(0.,1.-qDist*.115);
  }
  outgoingLight+=qTint*(qAcc/14.)*min(4.6,qLen)*(.72+.65*max(0.,-qPath.x/max(.01,qLen)));
  #include <opaque_fragment>`);
 }
 world.traverse(o=>{if(o.material?.isMeshLambertMaterial){o.material.onBeforeCompile=hook;o.material.needsUpdate=true}});
 return i=>{u.qSlope.value.set(...[[.49,-.18],[.28,.27],[.38,-.29]][i]);u.qTint.value.set(...[[.18,.157,.115],[.23,.128,.056],[.047,.079,.138]][i])}
}
