"use strict";

// La base de cada escritorio abarca dos por dos losetas. El empleado y el
// mostrador forman una sola superficie interactiva, incluida la silla.
function municipalDesk(i) {
  const coat = [25, 17, 45][i], hair = [2, 37, 3][i], skin = [35, 6, 35][i];
  block(-9,-18,0,18,17,9,coat,2,40);
  block(-10,-19,7,20,4,19,6,coat,2);
  g.save();
  g.translate(...project(0,-8,10));
  box(-7,-13,14,14,coat);
  for (const d of [-1,1]) {
    line(d*6,-9,d*5-8,-2,1,5);
    line(d*6,-9,d*5-8,-2,coat,3);
  }
  poly(8,-5,-12,4,-12,0,-4);
  rect(-1,-10,2,6,29);
  oval(0,-18,9,10,1);
  oval(0,-19,8,8,hair);
  if (i === 0) oval(5,-25,5,4,hair);
  oval(-1,-16,7,6,skin);
  for (const x of [-5,1]) {
    if (i === 1) box(x-1,-19,6,5,8);
    rect(x,-18,2,3,0);
  }
  if (i === 1) rect(-5,-13,8,2,36);
  else rect(-3,-13,3,1,3);
  rect(1,-15,2,1,40);
  if (i === 2) {
    rect(-7,-23,12,4,hair);
    rect(4,-21,3,7,hair);
  }
  g.restore();
  // Frente de nogal, cajones con tiradores y placa numerada.
  block(-18,1,0,36,17,14,5,40,2);
  for (const u of [-17,7]) for (const z of [2,8]) {
    frontPanel(u,18,z,10,5,41);
    frontPanel(u+3,18,z+2,4,1,7);
  }
  frontPanel(-6,18,2,12,11,coat);
  for (let j=0;j<=i;j++) frontPanel(-2*i+4*j-1,18,4,2,7,7);
  block(-19,0,14,38,19,3,6,41,3);
  plane(-13,2,17,25,14,coat);
  // Libro abierto, firma, sello y bandeja de correspondencia.
  for (const u of [-8,0]) {
    block(u,4,17,8,10,1,8,39,37);
    for (let v=6;v<=10;v+=2) plane(u+1,v,18,5,1,37);
  }
  plane(4,11,18,3,2,18);
  block(11,4,17,6,9,3,8,39,37);
  plane(11,7,20,6,2,18);
  block(-16,3,17,4,4,4,29,24,1);
  line(...project(-14,5,21),...project(-17,4,30),8,2);
  for (const u of [-6,6]) oval(...project(u,2,19),3,2,skin);
}
function officeFurniture(k) {
  if (k === "pot" || k === "floorlamp") return furniture(k);
  return sprite("office-" + k, () => {
    if (k === "waiting" || k === "archive") {
      stamp(furniture(k === "waiting" ? "sofa" : "books"),0,0,true);
    } else if (k === "files") {
      for (const u of [-18,0]) {
        block(u,-8,0,17,14,30,38,29,24);
        for (let z=2;z<=22;z+=10) {
          frontPanel(u+1,6,z,15,8,25);
          frontPanel(u+5,6,z+4,7,3,8);
          frontPanel(u+6,6,z+1,5,1,1);
        }
        block(u+2,-6,30,12,8,3,8,39,37);
        plane(u+6,-6,33,2,8,40);
      }
    } else if (k === "forms") {
      legs(18,8,11);
      block(-18,-8,11,36,16,3,6,40,2);
      for (const u of [-5,6]) {
        block(u,-6,14,10,12,2,8,39,37);
        for (let v=-4;v<=2;v+=2) plane(u+1,v,16,7,1,37);
      }
      lampshade(...project(-12,-1,14),true);
    } else municipalDesk(counters.indexOf(k));
  },112,112,56,84);
}
