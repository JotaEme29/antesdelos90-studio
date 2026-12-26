// Se empaqueta con esbuild en vendor/gltf.js (three viene del three.min.js global):
// npx esbuild vendor/src.js --bundle --format=iife --alias:three=./vendor/three-shim.cjs --outfile=vendor/gltf.js
import { GLTFLoader } from '../node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from '../node_modules/three/examples/jsm/utils/SkeletonUtils.js';
window.GLTFLoader = GLTFLoader; window.SkeletonUtils = SkeletonUtils;
import { BVHLoader } from '../node_modules/three/examples/jsm/loaders/BVHLoader.js';
window.BVHLoader = BVHLoader;
import * as BufferGeometryUtils from '../node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
window.BufferGeometryUtils = BufferGeometryUtils;
import { FBXLoader } from '../node_modules/three/examples/jsm/loaders/FBXLoader.js';
window.FBXLoader = FBXLoader;
