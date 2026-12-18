#version 300 es
precision highp float;
in float edge;
in vec3 tint;
in float energy;
in float core;
out vec4 result;
void main(){
  float r=abs(edge);
  float aa=clamp(length(vec2(dFdx(edge),dFdy(edge))),.45,1.6);
  float coverage=clamp((core*.5-r)/aa+.5,0.,min(1.,core/aa));
  float haze=.042*exp(-r*r*.32);
  float alpha=min(1.,energy*(coverage+haze));
  result=vec4(tint*alpha,alpha);
}
