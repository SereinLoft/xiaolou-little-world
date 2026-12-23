import * as THREE from './vendor/three/three.module.min.js';
import { launch } from './room/roam/main.js';
import { town } from './town.js';
import { comeHome } from './world/world.js';

// Pictures drawn in the page are registered under /drawings/ and served from this map.
const drawn = new Map();
const asset = path => drawn.get(path.split('?')[0]) ?? path;
THREE.DefaultLoadingManager.setURLModifier(asset);

comeHome();
const layout = await (await fetch(new URL('layout.json', import.meta.url))).json();
launch(layout, town, asset, drawn);
