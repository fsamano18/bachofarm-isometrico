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

// Módulos decorativos de 180 × 140 con pasillos de 60 unidades entre salas.
// Solo se dibujan en el fondo, sin añadir casillas al mapa ni zonas de toque.
const wingWidth = 240, wingDepth = 200;
function corridorFloor() {
  return sprite("hall-tiles", () => {
    plane(-31,-31,0,wingWidth+2,wingDepth+2,37);
    for (let u=-30; u<210; u+=20) for (let v=-30; v<170; v+=20) {
      plane(u,v,0,19,19,39);
      plane(u,v,0,19,1,8);
      plane(u,v,0,1,18,7);
      plane(u+2,v+2,0,16,16,((u+v)/20)%2 ? 39 : 7);
    }
    for (const u of [-23,201]) plane(u,-30,0,2,200,25);
    for (const v of [-23,161]) plane(-30,v,0,240,2,25);
    for (const u of [-22,202]) for (const v of [-22,162]) {
      plane(u-5,v-5,0,10,10,24);
      plane(u-3,v-3,0,6,6,6);
    }
  },450,230,205,40);
}

function officeWing(style) {
  return sprite("hall-wing-"+style, () => {
    const trim = [24,45,29,17][style];
    plane(0,0,0,180,140,2);
    for (let v=1;v<140;v+=7) {
      plane(1,v,0,178,6,v%3 ? 41 : 5);
      for (let u=12+(v%5)*8;u<178;u+=46) plane(u,v,0,1,6,40);
    }
    plane(8,10,0,164,84,trim);
    plane(10,12,0,160,80,7);
    plane(12,14,0,156,76,[25,46,30,18][style]);
    // Mamparas acristaladas con zócalo de madera.
    for (const side of [1,-1]) {
      g.save();
      g.scale(side,1);
      const length = side===1 ? 180 : 140;
      block(0,0,0,length,4,39,6,trim,2);
      for (let u=0;u<length;u+=20) {
        frontPanel(u+1,4,2,18,10,40);
        frontPanel(u+2,4,14,16,22,27);
        frontPanel(u+2,4,14,16,8,26);
        frontPanel(u+4,4,23,2,12,28);
        frontPanel(u+9,4,14,1,22,24);
      }
      block(0,0,38,length,5,3,6,40,2);
      g.restore();
    }
    const placeProp = (art,u,v,flip=false) => {
      const [x,y] = project(u,v);
      shadow(x+3,y+1,17,7);
      stamp(art,x,y,flip);
    };
    placeProp(furniture("pot"),15,16);
    placeProp(style%2 ? furniture("books") : officeFurniture("files"),90,14);
    placeProp(furniture("pot"),165,17);
    if (style===0 || style===2) {
      placeProp(furniture("sofa"),18,61,true);
      placeProp(officeFurniture("counter"+style),89,59);
      placeProp(officeFurniture("forms"),148,66,true);
      placeProp(furniture("seat"),66,82);
    } else {
      for (const u of [6,62,118]) {
        block(u,26,0,3,58,22,7,trim,trim);
        block(u,26,22,4,58,2,6,41,2);
        placeProp(officeFurniture("counter"+((u-6)/56+style)%3),u+29,55);
      }
    }
    // Corte bajo en las caras que miran al jugador, con puertas al pasillo.
    for (const [u,w] of [[0,68],[109,71]]) block(u,136,0,w,4,10,6,40,2);
    for (const [v,d] of [[0,92],[126,10]]) block(176,v,0,4,d,10,6,40,2);
    placeProp(furniture("pot"),14,119);
  },340,222,150,60);
}

// Una corona de ocho oficinas y la sala central, con el origen en la
// esquina posterior de la planta. La proyección del centro queda en (20,90).
const hallWidth = 3 * wingWidth, hallDepth = 3 * wingDepth, wallHeight = 80;
const hallBack = project(-wingWidth-30, -wingDepth-30, -10);
const hallWings = [];
for (let i=-1; i<=1; i++) for (let j=-1; j<=1; j++) {
  const [x,y] = project(i*wingWidth,j*wingDepth,-10);
  hallWings.push({x,y,central:i===0 && j===0,id:Math.abs(13*i+5*j+3),style:(i+2*j)&3});
}
hallWings.sort((a,b)=>a.y-b.y);

function hallOverview() {
  // Dejar libre el vértice superior en móviles horizontales.
  const inset = H * scale < 500 ? 68 / scale : 0;
  const span = hallWidth + hallDepth;
  const fit = Math.min((W-20)/(span+12), (H-inset-20)/(span/2+wallHeight+6));
  return {fit, centerY: (H+inset+wallHeight*fit)/2};
}

function hallWall(side) {
  const light = deep() ? 2 : night() ? 1 : 0;
  return sprite("hall-wall-"+side+"-"+light, () => {
    block(0,-4,0,120,4,wallHeight,6,side===1 ? 8 : 7,40);
    for (let u=0;u<120;u+=12) {
      frontPanel(u,0,0,12,16,2);
      frontPanel(u+1,0,2,10,12,40);
      frontPanel(u+2,0,3,8,10,41);
    }
    for (const h of [0,15,wallHeight-5]) block(0,0,h,120,3,4,6,40,2);
    block(0,0,0,5,4,wallHeight,7,5,2);
    // Ventanal de tres hojas, con paisaje, travesaños y alféizar.
    block(26,0,23,68,3,45,6,2,1);
    for (let u=30;u<=72;u+=21) {
      frontPanel(u,3,26,18,39,[31,20,29][light]);
      frontPanel(u,3,26,18,21,[28,7,30][light]);
      for (let j=0;j<6;j++) frontPanel(u+j*3,3,26,3,5+(u+j*7)%9,light===2 ? 24 : 45);
      frontPanel(u+3,3,46,2,17,light===2 ? 30 : 9);
      frontPanel(u,3,48,18,3,2);
    }
    block(23,0,21,74,8,4,7,41,2);
    block(24,0,68,72,5,3,6,40,2);
  },140,160,10,90);
}

function drawOfficeWings() {
  for (const {x,y} of hallWings) stamp(corridorFloor(),x,y);
  const [a,b] = hallBack;
  for (const side of [-1,1]) {
    const length = side===1 ? hallWidth : hallDepth;
    for (let u=0;u<length;u+=120)
      stamp(hallWall(side),a+side*u,b+u/2,side<0);
  }
  for (const {x,y,id,style,central} of hallWings) {
    if (central) continue;
    stamp(officeWing(style),x,y);
    const pose = pedestrianPose([2,5.5,7.5,5.5],id,t);
    const [u,v] = project(20*pose.x,20*pose.y);
    shadow(x+u,y+v,8,3);
    stamp(walker(id%7,pose.back,pose.step),x+u,y+v,pose.flip);
  }
  // Atenuar únicamente la planta del edificio, manteniendo el fondo gris.
  const tint = "#36264038";
  plane(-wingWidth-30,-wingDepth-30,-10,hallWidth,hallDepth,tint);
}
