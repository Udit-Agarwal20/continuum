#version 300 es
precision highp float;
in vec4 position;
#ifndef LOCAL
in vec4 rosette;
uniform float project;
in vec4 pipeline;
in vec4 network;
#endif
in vec4 info; // side, stable strand ID, arc fraction, signed distance
in vec2 gradient;
uniform vec2 viewport;
uniform vec4 box;
uniform vec3 pointer;
uniform float time;
uniform float progress;
uniform float limit;
out float edge;
out vec3 tint;
out float energy;
out float core;
float smooth5(float x){return x*x*x*(10.+x*(-15.+6.*x));}
void main(){
  float n=info.y, s=info.z, d=info.w;
  float u=smooth5(clamp(progress,0.,1.));
  float v=smooth5(clamp(progress-1.,0.,1.));
  float origin=1.-u;
  float phase=n*.147+s*6.28318;
  float bend=4.*(u*(1.-u)+v*(1.-v));
  float flower=0.;
  #ifdef LOCAL
    vec4 base=position;
  #else
    flower=smooth5(project)*u*(1.-v);
    vec4 work=mix(pipeline,rosette,smooth5(project));
    vec4 base=mix(mix(position,work,u),network,v);
  #endif
  // Cohesive bow, fixed at the endpoints of each arc. Use the travel
  // vector instead of a strand-dependent wave that unpicks neighbours.
  vec2 offset=vec2(0.);
  #ifndef LOCAL
    vec2 travel=progress<1.?work.xy-position.xy:network.xy-work.xy;
    offset=.22*vec2(-travel.y,travel.x)*sin(3.14159*s)*bend;
  #endif
  // Stream potential C + a*d + g(d)*(ambient + compact local vortex).
  // d and grad(d) are sampled once on the equilibrium curves.
  vec2 r=position.xy-pointer.xy;
  float pulse=pointer.z*exp(-dot(r,r)*32.);
  float ambient=.00032*sin(phase+time*.53);
  float g=d*d/(d*d+.0009);
  float dg=2.*d*.0009/pow(d*d+.0009,2.);
  vec2 grad=(.003+dg*(ambient+.004*pulse))*gradient
    +g*(-64.*r*.004*pulse);
  vec2 velocity=vec2(grad.y,-grad.x);
  float drift=.42*sin(.45*time+phase);
  vec2 motion=velocity*(drift+2.1*pulse);
  float depth=sin(.118*n+4.3*s);
  motion+=.013*depth*pointer.z*(pointer.xy-.5);
  // Reject large normal excursions, including at capsule seams.
  motion*=min(1.,.38*abs(d)/max(length(motion),.000001));
  offset+=origin*motion;
  offset+=.0028*sin(phase+time*.67)*sin(s*3.14159)*vec2(.5,1.)*(1.-origin);
  vec2 tangent=base.zw*box.zw;
  vec2 normal=vec2(-tangent.y,tangent.x)/max(length(tangent),.001);
  // Persistent tracers on edges and in the crossing band.
  float gold=1.-step(.5,min(min(abs(n-5.),abs(n-23.)),min(abs(n-49.),abs(n-74.))));
  gold=max(gold,1.-step(.5,min(min(abs(n-88.),abs(n-100.)),min(abs(n-124.),abs(n-146.)))));
  float nearSide=.5+.5*depth;
  float trace=pow(max(0.,cos(6.28318*s-time*.70+n*.029)),22.);
  float focus=exp(-14.*dot(base.xy-vec2(.40,.69),base.xy-vec2(.40,.69)));
  vec3 jade=mix(vec3(.21,.54,.49),vec3(.69,.94,.85),nearSide);
  vec3 ochre=vec3(.95,.68,.34);
  vec3 pigment=mix(jade,mix(ochre,vec3(.83,.80,1.),v),u*.82);
  tint=mix(pigment,ochre,gold);
  tint=mix(tint,vec3(1.,.99,.91),.33*trace+.21*pulse);
  float tip=mix(.016,.105,origin);
  float mask=smoothstep(0.,tip,min(s,1.-s));
  energy=(.22+.29*nearSide+.38*gold+.22*trace+.11*focus)*mask;
  energy*=mix(1.,.68,u)+flower*.86;
  tint=mix(tint,mix(vec3(.82,.47,.24),vec3(1.,.91,.65),nearSide),flower);
  energy*=1.+.43*bend;
  core=(.54+.36*nearSide+.52*gold+.37*flower)*limit;
  #ifdef LOCAL
    energy*=1.35;
  #endif
  edge=info.x*3.4;
  vec2 pixel=box.xy+(base.xy+offset)*box.zw+normal*edge;
  gl_Position=vec4((pixel/viewport*2.-1.)*vec2(1.,-1.),0.,1.);
}
