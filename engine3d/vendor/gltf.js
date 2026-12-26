(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // vendor/three-shim.cjs
  var require_three_shim = __commonJS({
    "vendor/three-shim.cjs"(exports, module) {
      module.exports = window.THREE;
    }
  });

  // node_modules/three/examples/jsm/loaders/GLTFLoader.js
  var import_three2 = __toESM(require_three_shim(), 1);

  // node_modules/three/examples/jsm/utils/BufferGeometryUtils.js
  var BufferGeometryUtils_exports = {};
  __export(BufferGeometryUtils_exports, {
    computeMikkTSpaceTangents: () => computeMikkTSpaceTangents,
    computeMorphedAttributes: () => computeMorphedAttributes,
    deepCloneAttribute: () => deepCloneAttribute,
    deinterleaveAttribute: () => deinterleaveAttribute,
    deinterleaveGeometry: () => deinterleaveGeometry,
    estimateBytesUsed: () => estimateBytesUsed,
    interleaveAttributes: () => interleaveAttributes,
    mergeAttributes: () => mergeAttributes,
    mergeBufferAttributes: () => mergeBufferAttributes,
    mergeBufferGeometries: () => mergeBufferGeometries,
    mergeGeometries: () => mergeGeometries,
    mergeGroups: () => mergeGroups,
    mergeVertices: () => mergeVertices,
    toCreasedNormals: () => toCreasedNormals,
    toTrianglesDrawMode: () => toTrianglesDrawMode
  });
  var import_three = __toESM(require_three_shim(), 1);
  function computeMikkTSpaceTangents(geometry, MikkTSpace, negateSign = true) {
    if (!MikkTSpace || !MikkTSpace.isReady) {
      throw new Error("BufferGeometryUtils: Initialized MikkTSpace library required.");
    }
    if (!geometry.hasAttribute("position") || !geometry.hasAttribute("normal") || !geometry.hasAttribute("uv")) {
      throw new Error('BufferGeometryUtils: Tangents require "position", "normal", and "uv" attributes.');
    }
    function getAttributeArray(attribute) {
      if (attribute.normalized || attribute.isInterleavedBufferAttribute) {
        const dstArray = new Float32Array(attribute.count * attribute.itemSize);
        for (let i2 = 0, j = 0; i2 < attribute.count; i2++) {
          dstArray[j++] = attribute.getX(i2);
          dstArray[j++] = attribute.getY(i2);
          if (attribute.itemSize > 2) {
            dstArray[j++] = attribute.getZ(i2);
          }
        }
        return dstArray;
      }
      if (attribute.array instanceof Float32Array) {
        return attribute.array;
      }
      return new Float32Array(attribute.array);
    }
    const _geometry = geometry.index ? geometry.toNonIndexed() : geometry;
    const tangents = MikkTSpace.generateTangents(
      getAttributeArray(_geometry.attributes.position),
      getAttributeArray(_geometry.attributes.normal),
      getAttributeArray(_geometry.attributes.uv)
    );
    if (negateSign) {
      for (let i2 = 3; i2 < tangents.length; i2 += 4) {
        tangents[i2] *= -1;
      }
    }
    _geometry.setAttribute("tangent", new import_three.BufferAttribute(tangents, 4));
    if (geometry !== _geometry) {
      geometry.copy(_geometry);
    }
    return geometry;
  }
  function mergeGeometries(geometries, useGroups = false) {
    const isIndexed = geometries[0].index !== null;
    const attributesUsed = new Set(Object.keys(geometries[0].attributes));
    const morphAttributesUsed = new Set(Object.keys(geometries[0].morphAttributes));
    const attributes = {};
    const morphAttributes = {};
    const morphTargetsRelative = geometries[0].morphTargetsRelative;
    const mergedGeometry = new import_three.BufferGeometry();
    let offset = 0;
    for (let i2 = 0; i2 < geometries.length; ++i2) {
      const geometry = geometries[i2];
      let attributesCount = 0;
      if (isIndexed !== (geometry.index !== null)) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i2 + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.");
        return null;
      }
      for (const name in geometry.attributes) {
        if (!attributesUsed.has(name)) {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i2 + '. All geometries must have compatible attributes; make sure "' + name + '" attribute exists among all geometries, or in none of them.');
          return null;
        }
        if (attributes[name] === void 0) attributes[name] = [];
        attributes[name].push(geometry.attributes[name]);
        attributesCount++;
      }
      if (attributesCount !== attributesUsed.size) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i2 + ". Make sure all geometries have the same number of attributes.");
        return null;
      }
      if (morphTargetsRelative !== geometry.morphTargetsRelative) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i2 + ". .morphTargetsRelative must be consistent throughout all geometries.");
        return null;
      }
      for (const name in geometry.morphAttributes) {
        if (!morphAttributesUsed.has(name)) {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i2 + ".  .morphAttributes must be consistent throughout all geometries.");
          return null;
        }
        if (morphAttributes[name] === void 0) morphAttributes[name] = [];
        morphAttributes[name].push(geometry.morphAttributes[name]);
      }
      if (useGroups) {
        let count;
        if (isIndexed) {
          count = geometry.index.count;
        } else if (geometry.attributes.position !== void 0) {
          count = geometry.attributes.position.count;
        } else {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i2 + ". The geometry must have either an index or a position attribute");
          return null;
        }
        mergedGeometry.addGroup(offset, count, i2);
        offset += count;
      }
    }
    if (isIndexed) {
      let indexOffset = 0;
      const mergedIndex = [];
      for (let i2 = 0; i2 < geometries.length; ++i2) {
        const index = geometries[i2].index;
        for (let j = 0; j < index.count; ++j) {
          mergedIndex.push(index.getX(j) + indexOffset);
        }
        indexOffset += geometries[i2].attributes.position.count;
      }
      mergedGeometry.setIndex(mergedIndex);
    }
    for (const name in attributes) {
      const mergedAttribute = mergeAttributes(attributes[name]);
      if (!mergedAttribute) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + name + " attribute.");
        return null;
      }
      mergedGeometry.setAttribute(name, mergedAttribute);
    }
    for (const name in morphAttributes) {
      const numMorphTargets = morphAttributes[name][0].length;
      if (numMorphTargets === 0) break;
      mergedGeometry.morphAttributes = mergedGeometry.morphAttributes || {};
      mergedGeometry.morphAttributes[name] = [];
      for (let i2 = 0; i2 < numMorphTargets; ++i2) {
        const morphAttributesToMerge = [];
        for (let j = 0; j < morphAttributes[name].length; ++j) {
          morphAttributesToMerge.push(morphAttributes[name][j][i2]);
        }
        const mergedMorphAttribute = mergeAttributes(morphAttributesToMerge);
        if (!mergedMorphAttribute) {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + name + " morphAttribute.");
          return null;
        }
        mergedGeometry.morphAttributes[name].push(mergedMorphAttribute);
      }
    }
    return mergedGeometry;
  }
  function mergeAttributes(attributes) {
    let TypedArray;
    let itemSize;
    let normalized;
    let gpuType = -1;
    let arrayLength = 0;
    for (let i2 = 0; i2 < attributes.length; ++i2) {
      const attribute = attributes[i2];
      if (attribute.isInterleavedBufferAttribute) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. InterleavedBufferAttributes are not supported.");
        return null;
      }
      if (TypedArray === void 0) TypedArray = attribute.array.constructor;
      if (TypedArray !== attribute.array.constructor) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.");
        return null;
      }
      if (itemSize === void 0) itemSize = attribute.itemSize;
      if (itemSize !== attribute.itemSize) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.");
        return null;
      }
      if (normalized === void 0) normalized = attribute.normalized;
      if (normalized !== attribute.normalized) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.");
        return null;
      }
      if (gpuType === -1) gpuType = attribute.gpuType;
      if (gpuType !== attribute.gpuType) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.");
        return null;
      }
      arrayLength += attribute.array.length;
    }
    const array = new TypedArray(arrayLength);
    let offset = 0;
    for (let i2 = 0; i2 < attributes.length; ++i2) {
      array.set(attributes[i2].array, offset);
      offset += attributes[i2].array.length;
    }
    const result = new import_three.BufferAttribute(array, itemSize, normalized);
    if (gpuType !== void 0) {
      result.gpuType = gpuType;
    }
    return result;
  }
  function deepCloneAttribute(attribute) {
    if (attribute.isInstancedInterleavedBufferAttribute || attribute.isInterleavedBufferAttribute) {
      return deinterleaveAttribute(attribute);
    }
    if (attribute.isInstancedBufferAttribute) {
      return new import_three.InstancedBufferAttribute().copy(attribute);
    }
    return new import_three.BufferAttribute().copy(attribute);
  }
  function interleaveAttributes(attributes) {
    let TypedArray;
    let arrayLength = 0;
    let stride = 0;
    for (let i2 = 0, l = attributes.length; i2 < l; ++i2) {
      const attribute = attributes[i2];
      if (TypedArray === void 0) TypedArray = attribute.array.constructor;
      if (TypedArray !== attribute.array.constructor) {
        console.error("AttributeBuffers of different types cannot be interleaved");
        return null;
      }
      arrayLength += attribute.array.length;
      stride += attribute.itemSize;
    }
    const interleavedBuffer = new import_three.InterleavedBuffer(new TypedArray(arrayLength), stride);
    let offset = 0;
    const res = [];
    const getters = ["getX", "getY", "getZ", "getW"];
    const setters = ["setX", "setY", "setZ", "setW"];
    for (let j = 0, l = attributes.length; j < l; j++) {
      const attribute = attributes[j];
      const itemSize = attribute.itemSize;
      const count = attribute.count;
      const iba = new import_three.InterleavedBufferAttribute(interleavedBuffer, itemSize, offset, attribute.normalized);
      res.push(iba);
      offset += itemSize;
      for (let c = 0; c < count; c++) {
        for (let k = 0; k < itemSize; k++) {
          iba[setters[k]](c, attribute[getters[k]](c));
        }
      }
    }
    return res;
  }
  function deinterleaveAttribute(attribute) {
    const cons = attribute.data.array.constructor;
    const count = attribute.count;
    const itemSize = attribute.itemSize;
    const normalized = attribute.normalized;
    const array = new cons(count * itemSize);
    let newAttribute;
    if (attribute.isInstancedInterleavedBufferAttribute) {
      newAttribute = new import_three.InstancedBufferAttribute(array, itemSize, normalized, attribute.meshPerAttribute);
    } else {
      newAttribute = new import_three.BufferAttribute(array, itemSize, normalized);
    }
    for (let i2 = 0; i2 < count; i2++) {
      newAttribute.setX(i2, attribute.getX(i2));
      if (itemSize >= 2) {
        newAttribute.setY(i2, attribute.getY(i2));
      }
      if (itemSize >= 3) {
        newAttribute.setZ(i2, attribute.getZ(i2));
      }
      if (itemSize >= 4) {
        newAttribute.setW(i2, attribute.getW(i2));
      }
    }
    return newAttribute;
  }
  function deinterleaveGeometry(geometry) {
    const attributes = geometry.attributes;
    const morphTargets = geometry.morphTargets;
    const attrMap = /* @__PURE__ */ new Map();
    for (const key in attributes) {
      const attr = attributes[key];
      if (attr.isInterleavedBufferAttribute) {
        if (!attrMap.has(attr)) {
          attrMap.set(attr, deinterleaveAttribute(attr));
        }
        attributes[key] = attrMap.get(attr);
      }
    }
    for (const key in morphTargets) {
      const attr = morphTargets[key];
      if (attr.isInterleavedBufferAttribute) {
        if (!attrMap.has(attr)) {
          attrMap.set(attr, deinterleaveAttribute(attr));
        }
        morphTargets[key] = attrMap.get(attr);
      }
    }
  }
  function estimateBytesUsed(geometry) {
    let mem = 0;
    for (const name in geometry.attributes) {
      const attr = geometry.getAttribute(name);
      mem += attr.count * attr.itemSize * attr.array.BYTES_PER_ELEMENT;
    }
    const indices = geometry.getIndex();
    mem += indices ? indices.count * indices.itemSize * indices.array.BYTES_PER_ELEMENT : 0;
    return mem;
  }
  function mergeVertices(geometry, tolerance = 1e-4) {
    tolerance = Math.max(tolerance, Number.EPSILON);
    const hashToIndex = {};
    const indices = geometry.getIndex();
    const positions = geometry.getAttribute("position");
    const vertexCount = indices ? indices.count : positions.count;
    let nextIndex = 0;
    const attributeNames = Object.keys(geometry.attributes);
    const tmpAttributes = {};
    const tmpMorphAttributes = {};
    const newIndices = [];
    const getters = ["getX", "getY", "getZ", "getW"];
    const setters = ["setX", "setY", "setZ", "setW"];
    for (let i2 = 0, l = attributeNames.length; i2 < l; i2++) {
      const name = attributeNames[i2];
      const attr = geometry.attributes[name];
      tmpAttributes[name] = new import_three.BufferAttribute(
        new attr.array.constructor(attr.count * attr.itemSize),
        attr.itemSize,
        attr.normalized
      );
      const morphAttr = geometry.morphAttributes[name];
      if (morphAttr) {
        tmpMorphAttributes[name] = new import_three.BufferAttribute(
          new morphAttr.array.constructor(morphAttr.count * morphAttr.itemSize),
          morphAttr.itemSize,
          morphAttr.normalized
        );
      }
    }
    const halfTolerance = tolerance * 0.5;
    const exponent = Math.log10(1 / tolerance);
    const hashMultiplier = Math.pow(10, exponent);
    const hashAdditive = halfTolerance * hashMultiplier;
    for (let i2 = 0; i2 < vertexCount; i2++) {
      const index = indices ? indices.getX(i2) : i2;
      let hash = "";
      for (let j = 0, l = attributeNames.length; j < l; j++) {
        const name = attributeNames[j];
        const attribute = geometry.getAttribute(name);
        const itemSize = attribute.itemSize;
        for (let k = 0; k < itemSize; k++) {
          hash += `${~~(attribute[getters[k]](index) * hashMultiplier + hashAdditive)},`;
        }
      }
      if (hash in hashToIndex) {
        newIndices.push(hashToIndex[hash]);
      } else {
        for (let j = 0, l = attributeNames.length; j < l; j++) {
          const name = attributeNames[j];
          const attribute = geometry.getAttribute(name);
          const morphAttr = geometry.morphAttributes[name];
          const itemSize = attribute.itemSize;
          const newarray = tmpAttributes[name];
          const newMorphArrays = tmpMorphAttributes[name];
          for (let k = 0; k < itemSize; k++) {
            const getterFunc = getters[k];
            const setterFunc = setters[k];
            newarray[setterFunc](nextIndex, attribute[getterFunc](index));
            if (morphAttr) {
              for (let m = 0, ml = morphAttr.length; m < ml; m++) {
                newMorphArrays[m][setterFunc](nextIndex, morphAttr[m][getterFunc](index));
              }
            }
          }
        }
        hashToIndex[hash] = nextIndex;
        newIndices.push(nextIndex);
        nextIndex++;
      }
    }
    const result = geometry.clone();
    for (const name in geometry.attributes) {
      const tmpAttribute = tmpAttributes[name];
      result.setAttribute(name, new import_three.BufferAttribute(
        tmpAttribute.array.slice(0, nextIndex * tmpAttribute.itemSize),
        tmpAttribute.itemSize,
        tmpAttribute.normalized
      ));
      if (!(name in tmpMorphAttributes)) continue;
      for (let j = 0; j < tmpMorphAttributes[name].length; j++) {
        const tmpMorphAttribute = tmpMorphAttributes[name][j];
        result.morphAttributes[name][j] = new import_three.BufferAttribute(
          tmpMorphAttribute.array.slice(0, nextIndex * tmpMorphAttribute.itemSize),
          tmpMorphAttribute.itemSize,
          tmpMorphAttribute.normalized
        );
      }
    }
    result.setIndex(newIndices);
    return result;
  }
  function toTrianglesDrawMode(geometry, drawMode) {
    if (drawMode === import_three.TrianglesDrawMode) {
      console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.");
      return geometry;
    }
    if (drawMode === import_three.TriangleFanDrawMode || drawMode === import_three.TriangleStripDrawMode) {
      let index = geometry.getIndex();
      if (index === null) {
        const indices = [];
        const position = geometry.getAttribute("position");
        if (position !== void 0) {
          for (let i2 = 0; i2 < position.count; i2++) {
            indices.push(i2);
          }
          geometry.setIndex(indices);
          index = geometry.getIndex();
        } else {
          console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.");
          return geometry;
        }
      }
      const numberOfTriangles = index.count - 2;
      const newIndices = [];
      if (drawMode === import_three.TriangleFanDrawMode) {
        for (let i2 = 1; i2 <= numberOfTriangles; i2++) {
          newIndices.push(index.getX(0));
          newIndices.push(index.getX(i2));
          newIndices.push(index.getX(i2 + 1));
        }
      } else {
        for (let i2 = 0; i2 < numberOfTriangles; i2++) {
          if (i2 % 2 === 0) {
            newIndices.push(index.getX(i2));
            newIndices.push(index.getX(i2 + 1));
            newIndices.push(index.getX(i2 + 2));
          } else {
            newIndices.push(index.getX(i2 + 2));
            newIndices.push(index.getX(i2 + 1));
            newIndices.push(index.getX(i2));
          }
        }
      }
      if (newIndices.length / 3 !== numberOfTriangles) {
        console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");
      }
      const newGeometry = geometry.clone();
      newGeometry.setIndex(newIndices);
      newGeometry.clearGroups();
      return newGeometry;
    } else {
      console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", drawMode);
      return geometry;
    }
  }
  function computeMorphedAttributes(object) {
    const _vA = new import_three.Vector3();
    const _vB = new import_three.Vector3();
    const _vC = new import_three.Vector3();
    const _tempA = new import_three.Vector3();
    const _tempB = new import_three.Vector3();
    const _tempC = new import_three.Vector3();
    const _morphA = new import_three.Vector3();
    const _morphB = new import_three.Vector3();
    const _morphC = new import_three.Vector3();
    function _calculateMorphedAttributeData(object2, attribute, morphAttribute, morphTargetsRelative2, a2, b2, c2, modifiedAttributeArray) {
      _vA.fromBufferAttribute(attribute, a2);
      _vB.fromBufferAttribute(attribute, b2);
      _vC.fromBufferAttribute(attribute, c2);
      const morphInfluences = object2.morphTargetInfluences;
      if (morphAttribute && morphInfluences) {
        _morphA.set(0, 0, 0);
        _morphB.set(0, 0, 0);
        _morphC.set(0, 0, 0);
        for (let i3 = 0, il2 = morphAttribute.length; i3 < il2; i3++) {
          const influence = morphInfluences[i3];
          const morph = morphAttribute[i3];
          if (influence === 0) continue;
          _tempA.fromBufferAttribute(morph, a2);
          _tempB.fromBufferAttribute(morph, b2);
          _tempC.fromBufferAttribute(morph, c2);
          if (morphTargetsRelative2) {
            _morphA.addScaledVector(_tempA, influence);
            _morphB.addScaledVector(_tempB, influence);
            _morphC.addScaledVector(_tempC, influence);
          } else {
            _morphA.addScaledVector(_tempA.sub(_vA), influence);
            _morphB.addScaledVector(_tempB.sub(_vB), influence);
            _morphC.addScaledVector(_tempC.sub(_vC), influence);
          }
        }
        _vA.add(_morphA);
        _vB.add(_morphB);
        _vC.add(_morphC);
      }
      if (object2.isSkinnedMesh) {
        object2.applyBoneTransform(a2, _vA);
        object2.applyBoneTransform(b2, _vB);
        object2.applyBoneTransform(c2, _vC);
      }
      modifiedAttributeArray[a2 * 3 + 0] = _vA.x;
      modifiedAttributeArray[a2 * 3 + 1] = _vA.y;
      modifiedAttributeArray[a2 * 3 + 2] = _vA.z;
      modifiedAttributeArray[b2 * 3 + 0] = _vB.x;
      modifiedAttributeArray[b2 * 3 + 1] = _vB.y;
      modifiedAttributeArray[b2 * 3 + 2] = _vB.z;
      modifiedAttributeArray[c2 * 3 + 0] = _vC.x;
      modifiedAttributeArray[c2 * 3 + 1] = _vC.y;
      modifiedAttributeArray[c2 * 3 + 2] = _vC.z;
    }
    const geometry = object.geometry;
    const material = object.material;
    let a, b, c;
    const index = geometry.index;
    const positionAttribute = geometry.attributes.position;
    const morphPosition = geometry.morphAttributes.position;
    const morphTargetsRelative = geometry.morphTargetsRelative;
    const normalAttribute = geometry.attributes.normal;
    const morphNormal = geometry.morphAttributes.position;
    const groups = geometry.groups;
    const drawRange = geometry.drawRange;
    let i2, j, il, jl;
    let group;
    let start, end;
    const modifiedPosition = new Float32Array(positionAttribute.count * positionAttribute.itemSize);
    const modifiedNormal = new Float32Array(normalAttribute.count * normalAttribute.itemSize);
    if (index !== null) {
      if (Array.isArray(material)) {
        for (i2 = 0, il = groups.length; i2 < il; i2++) {
          group = groups[i2];
          start = Math.max(group.start, drawRange.start);
          end = Math.min(group.start + group.count, drawRange.start + drawRange.count);
          for (j = start, jl = end; j < jl; j += 3) {
            a = index.getX(j);
            b = index.getX(j + 1);
            c = index.getX(j + 2);
            _calculateMorphedAttributeData(
              object,
              positionAttribute,
              morphPosition,
              morphTargetsRelative,
              a,
              b,
              c,
              modifiedPosition
            );
            _calculateMorphedAttributeData(
              object,
              normalAttribute,
              morphNormal,
              morphTargetsRelative,
              a,
              b,
              c,
              modifiedNormal
            );
          }
        }
      } else {
        start = Math.max(0, drawRange.start);
        end = Math.min(index.count, drawRange.start + drawRange.count);
        for (i2 = start, il = end; i2 < il; i2 += 3) {
          a = index.getX(i2);
          b = index.getX(i2 + 1);
          c = index.getX(i2 + 2);
          _calculateMorphedAttributeData(
            object,
            positionAttribute,
            morphPosition,
            morphTargetsRelative,
            a,
            b,
            c,
            modifiedPosition
          );
          _calculateMorphedAttributeData(
            object,
            normalAttribute,
            morphNormal,
            morphTargetsRelative,
            a,
            b,
            c,
            modifiedNormal
          );
        }
      }
    } else {
      if (Array.isArray(material)) {
        for (i2 = 0, il = groups.length; i2 < il; i2++) {
          group = groups[i2];
          start = Math.max(group.start, drawRange.start);
          end = Math.min(group.start + group.count, drawRange.start + drawRange.count);
          for (j = start, jl = end; j < jl; j += 3) {
            a = j;
            b = j + 1;
            c = j + 2;
            _calculateMorphedAttributeData(
              object,
              positionAttribute,
              morphPosition,
              morphTargetsRelative,
              a,
              b,
              c,
              modifiedPosition
            );
            _calculateMorphedAttributeData(
              object,
              normalAttribute,
              morphNormal,
              morphTargetsRelative,
              a,
              b,
              c,
              modifiedNormal
            );
          }
        }
      } else {
        start = Math.max(0, drawRange.start);
        end = Math.min(positionAttribute.count, drawRange.start + drawRange.count);
        for (i2 = start, il = end; i2 < il; i2 += 3) {
          a = i2;
          b = i2 + 1;
          c = i2 + 2;
          _calculateMorphedAttributeData(
            object,
            positionAttribute,
            morphPosition,
            morphTargetsRelative,
            a,
            b,
            c,
            modifiedPosition
          );
          _calculateMorphedAttributeData(
            object,
            normalAttribute,
            morphNormal,
            morphTargetsRelative,
            a,
            b,
            c,
            modifiedNormal
          );
        }
      }
    }
    const morphedPositionAttribute = new import_three.Float32BufferAttribute(modifiedPosition, 3);
    const morphedNormalAttribute = new import_three.Float32BufferAttribute(modifiedNormal, 3);
    return {
      positionAttribute,
      normalAttribute,
      morphedPositionAttribute,
      morphedNormalAttribute
    };
  }
  function mergeGroups(geometry) {
    if (geometry.groups.length === 0) {
      console.warn("THREE.BufferGeometryUtils.mergeGroups(): No groups are defined. Nothing to merge.");
      return geometry;
    }
    let groups = geometry.groups;
    groups = groups.sort((a, b) => {
      if (a.materialIndex !== b.materialIndex) return a.materialIndex - b.materialIndex;
      return a.start - b.start;
    });
    if (geometry.getIndex() === null) {
      const positionAttribute = geometry.getAttribute("position");
      const indices = [];
      for (let i2 = 0; i2 < positionAttribute.count; i2 += 3) {
        indices.push(i2, i2 + 1, i2 + 2);
      }
      geometry.setIndex(indices);
    }
    const index = geometry.getIndex();
    const newIndices = [];
    for (let i2 = 0; i2 < groups.length; i2++) {
      const group = groups[i2];
      const groupStart = group.start;
      const groupLength = groupStart + group.count;
      for (let j = groupStart; j < groupLength; j++) {
        newIndices.push(index.getX(j));
      }
    }
    geometry.dispose();
    geometry.setIndex(newIndices);
    let start = 0;
    for (let i2 = 0; i2 < groups.length; i2++) {
      const group = groups[i2];
      group.start = start;
      start += group.count;
    }
    let currentGroup = groups[0];
    geometry.groups = [currentGroup];
    for (let i2 = 1; i2 < groups.length; i2++) {
      const group = groups[i2];
      if (currentGroup.materialIndex === group.materialIndex) {
        currentGroup.count += group.count;
      } else {
        currentGroup = group;
        geometry.groups.push(currentGroup);
      }
    }
    return geometry;
  }
  function toCreasedNormals(geometry, creaseAngle = Math.PI / 3) {
    const creaseDot = Math.cos(creaseAngle);
    const hashMultiplier = (1 + 1e-10) * 100;
    const verts = [new import_three.Vector3(), new import_three.Vector3(), new import_three.Vector3()];
    const tempVec1 = new import_three.Vector3();
    const tempVec2 = new import_three.Vector3();
    const tempNorm = new import_three.Vector3();
    const tempNorm2 = new import_three.Vector3();
    function hashVertex(v) {
      const x2 = ~~(v.x * hashMultiplier);
      const y = ~~(v.y * hashMultiplier);
      const z = ~~(v.z * hashMultiplier);
      return `${x2},${y},${z}`;
    }
    const resultGeometry = geometry.index ? geometry.toNonIndexed() : geometry;
    const posAttr = resultGeometry.attributes.position;
    const vertexMap = {};
    for (let i2 = 0, l = posAttr.count / 3; i2 < l; i2++) {
      const i3 = 3 * i2;
      const a = verts[0].fromBufferAttribute(posAttr, i3 + 0);
      const b = verts[1].fromBufferAttribute(posAttr, i3 + 1);
      const c = verts[2].fromBufferAttribute(posAttr, i3 + 2);
      tempVec1.subVectors(c, b);
      tempVec2.subVectors(a, b);
      const normal = new import_three.Vector3().crossVectors(tempVec1, tempVec2).normalize();
      for (let n = 0; n < 3; n++) {
        const vert = verts[n];
        const hash = hashVertex(vert);
        if (!(hash in vertexMap)) {
          vertexMap[hash] = [];
        }
        vertexMap[hash].push(normal);
      }
    }
    const normalArray = new Float32Array(posAttr.count * 3);
    const normAttr = new import_three.BufferAttribute(normalArray, 3, false);
    for (let i2 = 0, l = posAttr.count / 3; i2 < l; i2++) {
      const i3 = 3 * i2;
      const a = verts[0].fromBufferAttribute(posAttr, i3 + 0);
      const b = verts[1].fromBufferAttribute(posAttr, i3 + 1);
      const c = verts[2].fromBufferAttribute(posAttr, i3 + 2);
      tempVec1.subVectors(c, b);
      tempVec2.subVectors(a, b);
      tempNorm.crossVectors(tempVec1, tempVec2).normalize();
      for (let n = 0; n < 3; n++) {
        const vert = verts[n];
        const hash = hashVertex(vert);
        const otherNormals = vertexMap[hash];
        tempNorm2.set(0, 0, 0);
        for (let k = 0, lk = otherNormals.length; k < lk; k++) {
          const otherNorm = otherNormals[k];
          if (tempNorm.dot(otherNorm) > creaseDot) {
            tempNorm2.add(otherNorm);
          }
        }
        tempNorm2.normalize();
        normAttr.setXYZ(i3 + n, tempNorm2.x, tempNorm2.y, tempNorm2.z);
      }
    }
    resultGeometry.setAttribute("normal", normAttr);
    return resultGeometry;
  }
  function mergeBufferGeometries(geometries, useGroups = false) {
    console.warn("THREE.BufferGeometryUtils: mergeBufferGeometries() has been renamed to mergeGeometries().");
    return mergeGeometries(geometries, useGroups);
  }
  function mergeBufferAttributes(attributes) {
    console.warn("THREE.BufferGeometryUtils: mergeBufferAttributes() has been renamed to mergeAttributes().");
    return mergeAttributes(attributes);
  }

  // node_modules/three/examples/jsm/loaders/GLTFLoader.js
  var GLTFLoader = class extends import_three2.Loader {
    constructor(manager) {
      super(manager);
      this.dracoLoader = null;
      this.ktx2Loader = null;
      this.meshoptDecoder = null;
      this.pluginCallbacks = [];
      this.register(function(parser) {
        return new GLTFMaterialsClearcoatExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFTextureBasisUExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFTextureWebPExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFTextureAVIFExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsSheenExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsTransmissionExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsVolumeExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsIorExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsEmissiveStrengthExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsSpecularExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsIridescenceExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsAnisotropyExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMaterialsBumpExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFLightsExtension(parser);
      });
      this.register(function(parser) {
        return new GLTFMeshoptCompression(parser);
      });
      this.register(function(parser) {
        return new GLTFMeshGpuInstancing(parser);
      });
    }
    load(url, onLoad, onProgress, onError) {
      const scope = this;
      let resourcePath;
      if (this.resourcePath !== "") {
        resourcePath = this.resourcePath;
      } else if (this.path !== "") {
        const relativeUrl = import_three2.LoaderUtils.extractUrlBase(url);
        resourcePath = import_three2.LoaderUtils.resolveURL(relativeUrl, this.path);
      } else {
        resourcePath = import_three2.LoaderUtils.extractUrlBase(url);
      }
      this.manager.itemStart(url);
      const _onError = function(e) {
        if (onError) {
          onError(e);
        } else {
          console.error(e);
        }
        scope.manager.itemError(url);
        scope.manager.itemEnd(url);
      };
      const loader = new import_three2.FileLoader(this.manager);
      loader.setPath(this.path);
      loader.setResponseType("arraybuffer");
      loader.setRequestHeader(this.requestHeader);
      loader.setWithCredentials(this.withCredentials);
      loader.load(url, function(data) {
        try {
          scope.parse(data, resourcePath, function(gltf) {
            onLoad(gltf);
            scope.manager.itemEnd(url);
          }, _onError);
        } catch (e) {
          _onError(e);
        }
      }, onProgress, _onError);
    }
    setDRACOLoader(dracoLoader) {
      this.dracoLoader = dracoLoader;
      return this;
    }
    setDDSLoader() {
      throw new Error(
        'THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".'
      );
    }
    setKTX2Loader(ktx2Loader) {
      this.ktx2Loader = ktx2Loader;
      return this;
    }
    setMeshoptDecoder(meshoptDecoder) {
      this.meshoptDecoder = meshoptDecoder;
      return this;
    }
    register(callback) {
      if (this.pluginCallbacks.indexOf(callback) === -1) {
        this.pluginCallbacks.push(callback);
      }
      return this;
    }
    unregister(callback) {
      if (this.pluginCallbacks.indexOf(callback) !== -1) {
        this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(callback), 1);
      }
      return this;
    }
    parse(data, path, onLoad, onError) {
      let json;
      const extensions = {};
      const plugins = {};
      const textDecoder = new TextDecoder();
      if (typeof data === "string") {
        json = JSON.parse(data);
      } else if (data instanceof ArrayBuffer) {
        const magic = textDecoder.decode(new Uint8Array(data, 0, 4));
        if (magic === BINARY_EXTENSION_HEADER_MAGIC) {
          try {
            extensions[EXTENSIONS.KHR_BINARY_GLTF] = new GLTFBinaryExtension(data);
          } catch (error) {
            if (onError) onError(error);
            return;
          }
          json = JSON.parse(extensions[EXTENSIONS.KHR_BINARY_GLTF].content);
        } else {
          json = JSON.parse(textDecoder.decode(data));
        }
      } else {
        json = data;
      }
      if (json.asset === void 0 || json.asset.version[0] < 2) {
        if (onError) onError(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
        return;
      }
      const parser = new GLTFParser(json, {
        path: path || this.resourcePath || "",
        crossOrigin: this.crossOrigin,
        requestHeader: this.requestHeader,
        manager: this.manager,
        ktx2Loader: this.ktx2Loader,
        meshoptDecoder: this.meshoptDecoder
      });
      parser.fileLoader.setRequestHeader(this.requestHeader);
      for (let i2 = 0; i2 < this.pluginCallbacks.length; i2++) {
        const plugin = this.pluginCallbacks[i2](parser);
        if (!plugin.name) console.error("THREE.GLTFLoader: Invalid plugin found: missing name");
        plugins[plugin.name] = plugin;
        extensions[plugin.name] = true;
      }
      if (json.extensionsUsed) {
        for (let i2 = 0; i2 < json.extensionsUsed.length; ++i2) {
          const extensionName = json.extensionsUsed[i2];
          const extensionsRequired = json.extensionsRequired || [];
          switch (extensionName) {
            case EXTENSIONS.KHR_MATERIALS_UNLIT:
              extensions[extensionName] = new GLTFMaterialsUnlitExtension();
              break;
            case EXTENSIONS.KHR_DRACO_MESH_COMPRESSION:
              extensions[extensionName] = new GLTFDracoMeshCompressionExtension(json, this.dracoLoader);
              break;
            case EXTENSIONS.KHR_TEXTURE_TRANSFORM:
              extensions[extensionName] = new GLTFTextureTransformExtension();
              break;
            case EXTENSIONS.KHR_MESH_QUANTIZATION:
              extensions[extensionName] = new GLTFMeshQuantizationExtension();
              break;
            default:
              if (extensionsRequired.indexOf(extensionName) >= 0 && plugins[extensionName] === void 0) {
                console.warn('THREE.GLTFLoader: Unknown extension "' + extensionName + '".');
              }
          }
        }
      }
      parser.setExtensions(extensions);
      parser.setPlugins(plugins);
      parser.parse(onLoad, onError);
    }
    parseAsync(data, path) {
      const scope = this;
      return new Promise(function(resolve, reject) {
        scope.parse(data, path, resolve, reject);
      });
    }
  };
  function GLTFRegistry() {
    let objects = {};
    return {
      get: function(key) {
        return objects[key];
      },
      add: function(key, object) {
        objects[key] = object;
      },
      remove: function(key) {
        delete objects[key];
      },
      removeAll: function() {
        objects = {};
      }
    };
  }
  var EXTENSIONS = {
    KHR_BINARY_GLTF: "KHR_binary_glTF",
    KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression",
    KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual",
    KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat",
    KHR_MATERIALS_IOR: "KHR_materials_ior",
    KHR_MATERIALS_SHEEN: "KHR_materials_sheen",
    KHR_MATERIALS_SPECULAR: "KHR_materials_specular",
    KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission",
    KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence",
    KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy",
    KHR_MATERIALS_UNLIT: "KHR_materials_unlit",
    KHR_MATERIALS_VOLUME: "KHR_materials_volume",
    KHR_TEXTURE_BASISU: "KHR_texture_basisu",
    KHR_TEXTURE_TRANSFORM: "KHR_texture_transform",
    KHR_MESH_QUANTIZATION: "KHR_mesh_quantization",
    KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength",
    EXT_MATERIALS_BUMP: "EXT_materials_bump",
    EXT_TEXTURE_WEBP: "EXT_texture_webp",
    EXT_TEXTURE_AVIF: "EXT_texture_avif",
    EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression",
    EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing"
  };
  var GLTFLightsExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_LIGHTS_PUNCTUAL;
      this.cache = { refs: {}, uses: {} };
    }
    _markDefs() {
      const parser = this.parser;
      const nodeDefs = this.parser.json.nodes || [];
      for (let nodeIndex = 0, nodeLength = nodeDefs.length; nodeIndex < nodeLength; nodeIndex++) {
        const nodeDef = nodeDefs[nodeIndex];
        if (nodeDef.extensions && nodeDef.extensions[this.name] && nodeDef.extensions[this.name].light !== void 0) {
          parser._addNodeRef(this.cache, nodeDef.extensions[this.name].light);
        }
      }
    }
    _loadLight(lightIndex) {
      const parser = this.parser;
      const cacheKey = "light:" + lightIndex;
      let dependency = parser.cache.get(cacheKey);
      if (dependency) return dependency;
      const json = parser.json;
      const extensions = json.extensions && json.extensions[this.name] || {};
      const lightDefs = extensions.lights || [];
      const lightDef = lightDefs[lightIndex];
      let lightNode;
      const color = new import_three2.Color(16777215);
      if (lightDef.color !== void 0) color.setRGB(lightDef.color[0], lightDef.color[1], lightDef.color[2], import_three2.LinearSRGBColorSpace);
      const range = lightDef.range !== void 0 ? lightDef.range : 0;
      switch (lightDef.type) {
        case "directional":
          lightNode = new import_three2.DirectionalLight(color);
          lightNode.target.position.set(0, 0, -1);
          lightNode.add(lightNode.target);
          break;
        case "point":
          lightNode = new import_three2.PointLight(color);
          lightNode.distance = range;
          break;
        case "spot":
          lightNode = new import_three2.SpotLight(color);
          lightNode.distance = range;
          lightDef.spot = lightDef.spot || {};
          lightDef.spot.innerConeAngle = lightDef.spot.innerConeAngle !== void 0 ? lightDef.spot.innerConeAngle : 0;
          lightDef.spot.outerConeAngle = lightDef.spot.outerConeAngle !== void 0 ? lightDef.spot.outerConeAngle : Math.PI / 4;
          lightNode.angle = lightDef.spot.outerConeAngle;
          lightNode.penumbra = 1 - lightDef.spot.innerConeAngle / lightDef.spot.outerConeAngle;
          lightNode.target.position.set(0, 0, -1);
          lightNode.add(lightNode.target);
          break;
        default:
          throw new Error("THREE.GLTFLoader: Unexpected light type: " + lightDef.type);
      }
      lightNode.position.set(0, 0, 0);
      lightNode.decay = 2;
      assignExtrasToUserData(lightNode, lightDef);
      if (lightDef.intensity !== void 0) lightNode.intensity = lightDef.intensity;
      lightNode.name = parser.createUniqueName(lightDef.name || "light_" + lightIndex);
      dependency = Promise.resolve(lightNode);
      parser.cache.add(cacheKey, dependency);
      return dependency;
    }
    getDependency(type, index) {
      if (type !== "light") return;
      return this._loadLight(index);
    }
    createNodeAttachment(nodeIndex) {
      const self2 = this;
      const parser = this.parser;
      const json = parser.json;
      const nodeDef = json.nodes[nodeIndex];
      const lightDef = nodeDef.extensions && nodeDef.extensions[this.name] || {};
      const lightIndex = lightDef.light;
      if (lightIndex === void 0) return null;
      return this._loadLight(lightIndex).then(function(light) {
        return parser._getNodeRef(self2.cache, lightIndex, light);
      });
    }
  };
  var GLTFMaterialsUnlitExtension = class {
    constructor() {
      this.name = EXTENSIONS.KHR_MATERIALS_UNLIT;
    }
    getMaterialType() {
      return import_three2.MeshBasicMaterial;
    }
    extendParams(materialParams, materialDef, parser) {
      const pending = [];
      materialParams.color = new import_three2.Color(1, 1, 1);
      materialParams.opacity = 1;
      const metallicRoughness = materialDef.pbrMetallicRoughness;
      if (metallicRoughness) {
        if (Array.isArray(metallicRoughness.baseColorFactor)) {
          const array = metallicRoughness.baseColorFactor;
          materialParams.color.setRGB(array[0], array[1], array[2], import_three2.LinearSRGBColorSpace);
          materialParams.opacity = array[3];
        }
        if (metallicRoughness.baseColorTexture !== void 0) {
          pending.push(parser.assignTexture(materialParams, "map", metallicRoughness.baseColorTexture, import_three2.SRGBColorSpace));
        }
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsEmissiveStrengthExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_EMISSIVE_STRENGTH;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const emissiveStrength = materialDef.extensions[this.name].emissiveStrength;
      if (emissiveStrength !== void 0) {
        materialParams.emissiveIntensity = emissiveStrength;
      }
      return Promise.resolve();
    }
  };
  var GLTFMaterialsClearcoatExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_CLEARCOAT;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      if (extension.clearcoatFactor !== void 0) {
        materialParams.clearcoat = extension.clearcoatFactor;
      }
      if (extension.clearcoatTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "clearcoatMap", extension.clearcoatTexture));
      }
      if (extension.clearcoatRoughnessFactor !== void 0) {
        materialParams.clearcoatRoughness = extension.clearcoatRoughnessFactor;
      }
      if (extension.clearcoatRoughnessTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "clearcoatRoughnessMap", extension.clearcoatRoughnessTexture));
      }
      if (extension.clearcoatNormalTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "clearcoatNormalMap", extension.clearcoatNormalTexture));
        if (extension.clearcoatNormalTexture.scale !== void 0) {
          const scale = extension.clearcoatNormalTexture.scale;
          materialParams.clearcoatNormalScale = new import_three2.Vector2(scale, scale);
        }
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsIridescenceExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_IRIDESCENCE;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      if (extension.iridescenceFactor !== void 0) {
        materialParams.iridescence = extension.iridescenceFactor;
      }
      if (extension.iridescenceTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "iridescenceMap", extension.iridescenceTexture));
      }
      if (extension.iridescenceIor !== void 0) {
        materialParams.iridescenceIOR = extension.iridescenceIor;
      }
      if (materialParams.iridescenceThicknessRange === void 0) {
        materialParams.iridescenceThicknessRange = [100, 400];
      }
      if (extension.iridescenceThicknessMinimum !== void 0) {
        materialParams.iridescenceThicknessRange[0] = extension.iridescenceThicknessMinimum;
      }
      if (extension.iridescenceThicknessMaximum !== void 0) {
        materialParams.iridescenceThicknessRange[1] = extension.iridescenceThicknessMaximum;
      }
      if (extension.iridescenceThicknessTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "iridescenceThicknessMap", extension.iridescenceThicknessTexture));
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsSheenExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_SHEEN;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      materialParams.sheenColor = new import_three2.Color(0, 0, 0);
      materialParams.sheenRoughness = 0;
      materialParams.sheen = 1;
      const extension = materialDef.extensions[this.name];
      if (extension.sheenColorFactor !== void 0) {
        const colorFactor = extension.sheenColorFactor;
        materialParams.sheenColor.setRGB(colorFactor[0], colorFactor[1], colorFactor[2], import_three2.LinearSRGBColorSpace);
      }
      if (extension.sheenRoughnessFactor !== void 0) {
        materialParams.sheenRoughness = extension.sheenRoughnessFactor;
      }
      if (extension.sheenColorTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "sheenColorMap", extension.sheenColorTexture, import_three2.SRGBColorSpace));
      }
      if (extension.sheenRoughnessTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "sheenRoughnessMap", extension.sheenRoughnessTexture));
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsTransmissionExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_TRANSMISSION;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      if (extension.transmissionFactor !== void 0) {
        materialParams.transmission = extension.transmissionFactor;
      }
      if (extension.transmissionTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "transmissionMap", extension.transmissionTexture));
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsVolumeExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_VOLUME;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      materialParams.thickness = extension.thicknessFactor !== void 0 ? extension.thicknessFactor : 0;
      if (extension.thicknessTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "thicknessMap", extension.thicknessTexture));
      }
      materialParams.attenuationDistance = extension.attenuationDistance || Infinity;
      const colorArray = extension.attenuationColor || [1, 1, 1];
      materialParams.attenuationColor = new import_three2.Color().setRGB(colorArray[0], colorArray[1], colorArray[2], import_three2.LinearSRGBColorSpace);
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsIorExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_IOR;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const extension = materialDef.extensions[this.name];
      materialParams.ior = extension.ior !== void 0 ? extension.ior : 1.5;
      return Promise.resolve();
    }
  };
  var GLTFMaterialsSpecularExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_SPECULAR;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      materialParams.specularIntensity = extension.specularFactor !== void 0 ? extension.specularFactor : 1;
      if (extension.specularTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "specularIntensityMap", extension.specularTexture));
      }
      const colorArray = extension.specularColorFactor || [1, 1, 1];
      materialParams.specularColor = new import_three2.Color().setRGB(colorArray[0], colorArray[1], colorArray[2], import_three2.LinearSRGBColorSpace);
      if (extension.specularColorTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "specularColorMap", extension.specularColorTexture, import_three2.SRGBColorSpace));
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsBumpExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.EXT_MATERIALS_BUMP;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      materialParams.bumpScale = extension.bumpFactor !== void 0 ? extension.bumpFactor : 1;
      if (extension.bumpTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "bumpMap", extension.bumpTexture));
      }
      return Promise.all(pending);
    }
  };
  var GLTFMaterialsAnisotropyExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_MATERIALS_ANISOTROPY;
    }
    getMaterialType(materialIndex) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) return null;
      return import_three2.MeshPhysicalMaterial;
    }
    extendMaterialParams(materialIndex, materialParams) {
      const parser = this.parser;
      const materialDef = parser.json.materials[materialIndex];
      if (!materialDef.extensions || !materialDef.extensions[this.name]) {
        return Promise.resolve();
      }
      const pending = [];
      const extension = materialDef.extensions[this.name];
      if (extension.anisotropyStrength !== void 0) {
        materialParams.anisotropy = extension.anisotropyStrength;
      }
      if (extension.anisotropyRotation !== void 0) {
        materialParams.anisotropyRotation = extension.anisotropyRotation;
      }
      if (extension.anisotropyTexture !== void 0) {
        pending.push(parser.assignTexture(materialParams, "anisotropyMap", extension.anisotropyTexture));
      }
      return Promise.all(pending);
    }
  };
  var GLTFTextureBasisUExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.KHR_TEXTURE_BASISU;
    }
    loadTexture(textureIndex) {
      const parser = this.parser;
      const json = parser.json;
      const textureDef = json.textures[textureIndex];
      if (!textureDef.extensions || !textureDef.extensions[this.name]) {
        return null;
      }
      const extension = textureDef.extensions[this.name];
      const loader = parser.options.ktx2Loader;
      if (!loader) {
        if (json.extensionsRequired && json.extensionsRequired.indexOf(this.name) >= 0) {
          throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
        } else {
          return null;
        }
      }
      return parser.loadTextureImage(textureIndex, extension.source, loader);
    }
  };
  var GLTFTextureWebPExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.EXT_TEXTURE_WEBP;
      this.isSupported = null;
    }
    loadTexture(textureIndex) {
      const name = this.name;
      const parser = this.parser;
      const json = parser.json;
      const textureDef = json.textures[textureIndex];
      if (!textureDef.extensions || !textureDef.extensions[name]) {
        return null;
      }
      const extension = textureDef.extensions[name];
      const source = json.images[extension.source];
      let loader = parser.textureLoader;
      if (source.uri) {
        const handler = parser.options.manager.getHandler(source.uri);
        if (handler !== null) loader = handler;
      }
      return this.detectSupport().then(function(isSupported) {
        if (isSupported) return parser.loadTextureImage(textureIndex, extension.source, loader);
        if (json.extensionsRequired && json.extensionsRequired.indexOf(name) >= 0) {
          throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");
        }
        return parser.loadTexture(textureIndex);
      });
    }
    detectSupport() {
      if (!this.isSupported) {
        this.isSupported = new Promise(function(resolve) {
          const image = new Image();
          image.src = "data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA";
          image.onload = image.onerror = function() {
            resolve(image.height === 1);
          };
        });
      }
      return this.isSupported;
    }
  };
  var GLTFTextureAVIFExtension = class {
    constructor(parser) {
      this.parser = parser;
      this.name = EXTENSIONS.EXT_TEXTURE_AVIF;
      this.isSupported = null;
    }
    loadTexture(textureIndex) {
      const name = this.name;
      const parser = this.parser;
      const json = parser.json;
      const textureDef = json.textures[textureIndex];
      if (!textureDef.extensions || !textureDef.extensions[name]) {
        return null;
      }
      const extension = textureDef.extensions[name];
      const source = json.images[extension.source];
      let loader = parser.textureLoader;
      if (source.uri) {
        const handler = parser.options.manager.getHandler(source.uri);
        if (handler !== null) loader = handler;
      }
      return this.detectSupport().then(function(isSupported) {
        if (isSupported) return parser.loadTextureImage(textureIndex, extension.source, loader);
        if (json.extensionsRequired && json.extensionsRequired.indexOf(name) >= 0) {
          throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");
        }
        return parser.loadTexture(textureIndex);
      });
    }
    detectSupport() {
      if (!this.isSupported) {
        this.isSupported = new Promise(function(resolve) {
          const image = new Image();
          image.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=";
          image.onload = image.onerror = function() {
            resolve(image.height === 1);
          };
        });
      }
      return this.isSupported;
    }
  };
  var GLTFMeshoptCompression = class {
    constructor(parser) {
      this.name = EXTENSIONS.EXT_MESHOPT_COMPRESSION;
      this.parser = parser;
    }
    loadBufferView(index) {
      const json = this.parser.json;
      const bufferView = json.bufferViews[index];
      if (bufferView.extensions && bufferView.extensions[this.name]) {
        const extensionDef = bufferView.extensions[this.name];
        const buffer = this.parser.getDependency("buffer", extensionDef.buffer);
        const decoder = this.parser.options.meshoptDecoder;
        if (!decoder || !decoder.supported) {
          if (json.extensionsRequired && json.extensionsRequired.indexOf(this.name) >= 0) {
            throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
          } else {
            return null;
          }
        }
        return buffer.then(function(res) {
          const byteOffset = extensionDef.byteOffset || 0;
          const byteLength = extensionDef.byteLength || 0;
          const count = extensionDef.count;
          const stride = extensionDef.byteStride;
          const source = new Uint8Array(res, byteOffset, byteLength);
          if (decoder.decodeGltfBufferAsync) {
            return decoder.decodeGltfBufferAsync(count, stride, source, extensionDef.mode, extensionDef.filter).then(function(res2) {
              return res2.buffer;
            });
          } else {
            return decoder.ready.then(function() {
              const result = new ArrayBuffer(count * stride);
              decoder.decodeGltfBuffer(new Uint8Array(result), count, stride, source, extensionDef.mode, extensionDef.filter);
              return result;
            });
          }
        });
      } else {
        return null;
      }
    }
  };
  var GLTFMeshGpuInstancing = class {
    constructor(parser) {
      this.name = EXTENSIONS.EXT_MESH_GPU_INSTANCING;
      this.parser = parser;
    }
    createNodeMesh(nodeIndex) {
      const json = this.parser.json;
      const nodeDef = json.nodes[nodeIndex];
      if (!nodeDef.extensions || !nodeDef.extensions[this.name] || nodeDef.mesh === void 0) {
        return null;
      }
      const meshDef = json.meshes[nodeDef.mesh];
      for (const primitive of meshDef.primitives) {
        if (primitive.mode !== WEBGL_CONSTANTS.TRIANGLES && primitive.mode !== WEBGL_CONSTANTS.TRIANGLE_STRIP && primitive.mode !== WEBGL_CONSTANTS.TRIANGLE_FAN && primitive.mode !== void 0) {
          return null;
        }
      }
      const extensionDef = nodeDef.extensions[this.name];
      const attributesDef = extensionDef.attributes;
      const pending = [];
      const attributes = {};
      for (const key in attributesDef) {
        pending.push(this.parser.getDependency("accessor", attributesDef[key]).then((accessor) => {
          attributes[key] = accessor;
          return attributes[key];
        }));
      }
      if (pending.length < 1) {
        return null;
      }
      pending.push(this.parser.createNodeMesh(nodeIndex));
      return Promise.all(pending).then((results) => {
        const nodeObject = results.pop();
        const meshes = nodeObject.isGroup ? nodeObject.children : [nodeObject];
        const count = results[0].count;
        const instancedMeshes = [];
        for (const mesh of meshes) {
          const m = new import_three2.Matrix4();
          const p = new import_three2.Vector3();
          const q = new import_three2.Quaternion();
          const s = new import_three2.Vector3(1, 1, 1);
          const instancedMesh = new import_three2.InstancedMesh(mesh.geometry, mesh.material, count);
          for (let i2 = 0; i2 < count; i2++) {
            if (attributes.TRANSLATION) {
              p.fromBufferAttribute(attributes.TRANSLATION, i2);
            }
            if (attributes.ROTATION) {
              q.fromBufferAttribute(attributes.ROTATION, i2);
            }
            if (attributes.SCALE) {
              s.fromBufferAttribute(attributes.SCALE, i2);
            }
            instancedMesh.setMatrixAt(i2, m.compose(p, q, s));
          }
          for (const attributeName in attributes) {
            if (attributeName === "_COLOR_0") {
              const attr = attributes[attributeName];
              instancedMesh.instanceColor = new import_three2.InstancedBufferAttribute(attr.array, attr.itemSize, attr.normalized);
            } else if (attributeName !== "TRANSLATION" && attributeName !== "ROTATION" && attributeName !== "SCALE") {
              mesh.geometry.setAttribute(attributeName, attributes[attributeName]);
            }
          }
          import_three2.Object3D.prototype.copy.call(instancedMesh, mesh);
          this.parser.assignFinalMaterial(instancedMesh);
          instancedMeshes.push(instancedMesh);
        }
        if (nodeObject.isGroup) {
          nodeObject.clear();
          nodeObject.add(...instancedMeshes);
          return nodeObject;
        }
        return instancedMeshes[0];
      });
    }
  };
  var BINARY_EXTENSION_HEADER_MAGIC = "glTF";
  var BINARY_EXTENSION_HEADER_LENGTH = 12;
  var BINARY_EXTENSION_CHUNK_TYPES = { JSON: 1313821514, BIN: 5130562 };
  var GLTFBinaryExtension = class {
    constructor(data) {
      this.name = EXTENSIONS.KHR_BINARY_GLTF;
      this.content = null;
      this.body = null;
      const headerView = new DataView(data, 0, BINARY_EXTENSION_HEADER_LENGTH);
      const textDecoder = new TextDecoder();
      this.header = {
        magic: textDecoder.decode(new Uint8Array(data.slice(0, 4))),
        version: headerView.getUint32(4, true),
        length: headerView.getUint32(8, true)
      };
      if (this.header.magic !== BINARY_EXTENSION_HEADER_MAGIC) {
        throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
      } else if (this.header.version < 2) {
        throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
      }
      const chunkContentsLength = this.header.length - BINARY_EXTENSION_HEADER_LENGTH;
      const chunkView = new DataView(data, BINARY_EXTENSION_HEADER_LENGTH);
      let chunkIndex = 0;
      while (chunkIndex < chunkContentsLength) {
        const chunkLength = chunkView.getUint32(chunkIndex, true);
        chunkIndex += 4;
        const chunkType = chunkView.getUint32(chunkIndex, true);
        chunkIndex += 4;
        if (chunkType === BINARY_EXTENSION_CHUNK_TYPES.JSON) {
          const contentArray = new Uint8Array(data, BINARY_EXTENSION_HEADER_LENGTH + chunkIndex, chunkLength);
          this.content = textDecoder.decode(contentArray);
        } else if (chunkType === BINARY_EXTENSION_CHUNK_TYPES.BIN) {
          const byteOffset = BINARY_EXTENSION_HEADER_LENGTH + chunkIndex;
          this.body = data.slice(byteOffset, byteOffset + chunkLength);
        }
        chunkIndex += chunkLength;
      }
      if (this.content === null) {
        throw new Error("THREE.GLTFLoader: JSON content not found.");
      }
    }
  };
  var GLTFDracoMeshCompressionExtension = class {
    constructor(json, dracoLoader) {
      if (!dracoLoader) {
        throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
      }
      this.name = EXTENSIONS.KHR_DRACO_MESH_COMPRESSION;
      this.json = json;
      this.dracoLoader = dracoLoader;
      this.dracoLoader.preload();
    }
    decodePrimitive(primitive, parser) {
      const json = this.json;
      const dracoLoader = this.dracoLoader;
      const bufferViewIndex = primitive.extensions[this.name].bufferView;
      const gltfAttributeMap = primitive.extensions[this.name].attributes;
      const threeAttributeMap = {};
      const attributeNormalizedMap = {};
      const attributeTypeMap = {};
      for (const attributeName in gltfAttributeMap) {
        const threeAttributeName = ATTRIBUTES[attributeName] || attributeName.toLowerCase();
        threeAttributeMap[threeAttributeName] = gltfAttributeMap[attributeName];
      }
      for (const attributeName in primitive.attributes) {
        const threeAttributeName = ATTRIBUTES[attributeName] || attributeName.toLowerCase();
        if (gltfAttributeMap[attributeName] !== void 0) {
          const accessorDef = json.accessors[primitive.attributes[attributeName]];
          const componentType = WEBGL_COMPONENT_TYPES[accessorDef.componentType];
          attributeTypeMap[threeAttributeName] = componentType.name;
          attributeNormalizedMap[threeAttributeName] = accessorDef.normalized === true;
        }
      }
      return parser.getDependency("bufferView", bufferViewIndex).then(function(bufferView) {
        return new Promise(function(resolve, reject) {
          dracoLoader.decodeDracoFile(bufferView, function(geometry) {
            for (const attributeName in geometry.attributes) {
              const attribute = geometry.attributes[attributeName];
              const normalized = attributeNormalizedMap[attributeName];
              if (normalized !== void 0) attribute.normalized = normalized;
            }
            resolve(geometry);
          }, threeAttributeMap, attributeTypeMap, import_three2.LinearSRGBColorSpace, reject);
        });
      });
    }
  };
  var GLTFTextureTransformExtension = class {
    constructor() {
      this.name = EXTENSIONS.KHR_TEXTURE_TRANSFORM;
    }
    extendTexture(texture, transform) {
      if ((transform.texCoord === void 0 || transform.texCoord === texture.channel) && transform.offset === void 0 && transform.rotation === void 0 && transform.scale === void 0) {
        return texture;
      }
      texture = texture.clone();
      if (transform.texCoord !== void 0) {
        texture.channel = transform.texCoord;
      }
      if (transform.offset !== void 0) {
        texture.offset.fromArray(transform.offset);
      }
      if (transform.rotation !== void 0) {
        texture.rotation = transform.rotation;
      }
      if (transform.scale !== void 0) {
        texture.repeat.fromArray(transform.scale);
      }
      texture.needsUpdate = true;
      return texture;
    }
  };
  var GLTFMeshQuantizationExtension = class {
    constructor() {
      this.name = EXTENSIONS.KHR_MESH_QUANTIZATION;
    }
  };
  var GLTFCubicSplineInterpolant = class extends import_three2.Interpolant {
    constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
      super(parameterPositions, sampleValues, sampleSize, resultBuffer);
    }
    copySampleValue_(index) {
      const result = this.resultBuffer, values = this.sampleValues, valueSize = this.valueSize, offset = index * valueSize * 3 + valueSize;
      for (let i2 = 0; i2 !== valueSize; i2++) {
        result[i2] = values[offset + i2];
      }
      return result;
    }
    interpolate_(i1, t0, t, t1) {
      const result = this.resultBuffer;
      const values = this.sampleValues;
      const stride = this.valueSize;
      const stride2 = stride * 2;
      const stride3 = stride * 3;
      const td2 = t1 - t0;
      const p = (t - t0) / td2;
      const pp = p * p;
      const ppp = pp * p;
      const offset1 = i1 * stride3;
      const offset0 = offset1 - stride3;
      const s2 = -2 * ppp + 3 * pp;
      const s3 = ppp - pp;
      const s0 = 1 - s2;
      const s1 = s3 - pp + p;
      for (let i2 = 0; i2 !== stride; i2++) {
        const p0 = values[offset0 + i2 + stride];
        const m0 = values[offset0 + i2 + stride2] * td2;
        const p1 = values[offset1 + i2 + stride];
        const m1 = values[offset1 + i2] * td2;
        result[i2] = s0 * p0 + s1 * m0 + s2 * p1 + s3 * m1;
      }
      return result;
    }
  };
  var _q = new import_three2.Quaternion();
  var GLTFCubicSplineQuaternionInterpolant = class extends GLTFCubicSplineInterpolant {
    interpolate_(i1, t0, t, t1) {
      const result = super.interpolate_(i1, t0, t, t1);
      _q.fromArray(result).normalize().toArray(result);
      return result;
    }
  };
  var WEBGL_CONSTANTS = {
    FLOAT: 5126,
    //FLOAT_MAT2: 35674,
    FLOAT_MAT3: 35675,
    FLOAT_MAT4: 35676,
    FLOAT_VEC2: 35664,
    FLOAT_VEC3: 35665,
    FLOAT_VEC4: 35666,
    LINEAR: 9729,
    REPEAT: 10497,
    SAMPLER_2D: 35678,
    POINTS: 0,
    LINES: 1,
    LINE_LOOP: 2,
    LINE_STRIP: 3,
    TRIANGLES: 4,
    TRIANGLE_STRIP: 5,
    TRIANGLE_FAN: 6,
    UNSIGNED_BYTE: 5121,
    UNSIGNED_SHORT: 5123
  };
  var WEBGL_COMPONENT_TYPES = {
    5120: Int8Array,
    5121: Uint8Array,
    5122: Int16Array,
    5123: Uint16Array,
    5125: Uint32Array,
    5126: Float32Array
  };
  var WEBGL_FILTERS = {
    9728: import_three2.NearestFilter,
    9729: import_three2.LinearFilter,
    9984: import_three2.NearestMipmapNearestFilter,
    9985: import_three2.LinearMipmapNearestFilter,
    9986: import_three2.NearestMipmapLinearFilter,
    9987: import_three2.LinearMipmapLinearFilter
  };
  var WEBGL_WRAPPINGS = {
    33071: import_three2.ClampToEdgeWrapping,
    33648: import_three2.MirroredRepeatWrapping,
    10497: import_three2.RepeatWrapping
  };
  var WEBGL_TYPE_SIZES = {
    "SCALAR": 1,
    "VEC2": 2,
    "VEC3": 3,
    "VEC4": 4,
    "MAT2": 4,
    "MAT3": 9,
    "MAT4": 16
  };
  var ATTRIBUTES = {
    POSITION: "position",
    NORMAL: "normal",
    TANGENT: "tangent",
    TEXCOORD_0: "uv",
    TEXCOORD_1: "uv1",
    TEXCOORD_2: "uv2",
    TEXCOORD_3: "uv3",
    COLOR_0: "color",
    WEIGHTS_0: "skinWeight",
    JOINTS_0: "skinIndex"
  };
  var PATH_PROPERTIES = {
    scale: "scale",
    translation: "position",
    rotation: "quaternion",
    weights: "morphTargetInfluences"
  };
  var INTERPOLATION = {
    CUBICSPLINE: void 0,
    // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
    // keyframe track will be initialized with a default interpolation type, then modified.
    LINEAR: import_three2.InterpolateLinear,
    STEP: import_three2.InterpolateDiscrete
  };
  var ALPHA_MODES = {
    OPAQUE: "OPAQUE",
    MASK: "MASK",
    BLEND: "BLEND"
  };
  function createDefaultMaterial(cache) {
    if (cache["DefaultMaterial"] === void 0) {
      cache["DefaultMaterial"] = new import_three2.MeshStandardMaterial({
        color: 16777215,
        emissive: 0,
        metalness: 1,
        roughness: 1,
        transparent: false,
        depthTest: true,
        side: import_three2.FrontSide
      });
    }
    return cache["DefaultMaterial"];
  }
  function addUnknownExtensionsToUserData(knownExtensions, object, objectDef) {
    for (const name in objectDef.extensions) {
      if (knownExtensions[name] === void 0) {
        object.userData.gltfExtensions = object.userData.gltfExtensions || {};
        object.userData.gltfExtensions[name] = objectDef.extensions[name];
      }
    }
  }
  function assignExtrasToUserData(object, gltfDef) {
    if (gltfDef.extras !== void 0) {
      if (typeof gltfDef.extras === "object") {
        Object.assign(object.userData, gltfDef.extras);
      } else {
        console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + gltfDef.extras);
      }
    }
  }
  function addMorphTargets(geometry, targets, parser) {
    let hasMorphPosition = false;
    let hasMorphNormal = false;
    let hasMorphColor = false;
    for (let i2 = 0, il = targets.length; i2 < il; i2++) {
      const target = targets[i2];
      if (target.POSITION !== void 0) hasMorphPosition = true;
      if (target.NORMAL !== void 0) hasMorphNormal = true;
      if (target.COLOR_0 !== void 0) hasMorphColor = true;
      if (hasMorphPosition && hasMorphNormal && hasMorphColor) break;
    }
    if (!hasMorphPosition && !hasMorphNormal && !hasMorphColor) return Promise.resolve(geometry);
    const pendingPositionAccessors = [];
    const pendingNormalAccessors = [];
    const pendingColorAccessors = [];
    for (let i2 = 0, il = targets.length; i2 < il; i2++) {
      const target = targets[i2];
      if (hasMorphPosition) {
        const pendingAccessor = target.POSITION !== void 0 ? parser.getDependency("accessor", target.POSITION) : geometry.attributes.position;
        pendingPositionAccessors.push(pendingAccessor);
      }
      if (hasMorphNormal) {
        const pendingAccessor = target.NORMAL !== void 0 ? parser.getDependency("accessor", target.NORMAL) : geometry.attributes.normal;
        pendingNormalAccessors.push(pendingAccessor);
      }
      if (hasMorphColor) {
        const pendingAccessor = target.COLOR_0 !== void 0 ? parser.getDependency("accessor", target.COLOR_0) : geometry.attributes.color;
        pendingColorAccessors.push(pendingAccessor);
      }
    }
    return Promise.all([
      Promise.all(pendingPositionAccessors),
      Promise.all(pendingNormalAccessors),
      Promise.all(pendingColorAccessors)
    ]).then(function(accessors) {
      const morphPositions = accessors[0];
      const morphNormals = accessors[1];
      const morphColors = accessors[2];
      if (hasMorphPosition) geometry.morphAttributes.position = morphPositions;
      if (hasMorphNormal) geometry.morphAttributes.normal = morphNormals;
      if (hasMorphColor) geometry.morphAttributes.color = morphColors;
      geometry.morphTargetsRelative = true;
      return geometry;
    });
  }
  function updateMorphTargets(mesh, meshDef) {
    mesh.updateMorphTargets();
    if (meshDef.weights !== void 0) {
      for (let i2 = 0, il = meshDef.weights.length; i2 < il; i2++) {
        mesh.morphTargetInfluences[i2] = meshDef.weights[i2];
      }
    }
    if (meshDef.extras && Array.isArray(meshDef.extras.targetNames)) {
      const targetNames = meshDef.extras.targetNames;
      if (mesh.morphTargetInfluences.length === targetNames.length) {
        mesh.morphTargetDictionary = {};
        for (let i2 = 0, il = targetNames.length; i2 < il; i2++) {
          mesh.morphTargetDictionary[targetNames[i2]] = i2;
        }
      } else {
        console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
      }
    }
  }
  function createPrimitiveKey(primitiveDef) {
    let geometryKey;
    const dracoExtension = primitiveDef.extensions && primitiveDef.extensions[EXTENSIONS.KHR_DRACO_MESH_COMPRESSION];
    if (dracoExtension) {
      geometryKey = "draco:" + dracoExtension.bufferView + ":" + dracoExtension.indices + ":" + createAttributesKey(dracoExtension.attributes);
    } else {
      geometryKey = primitiveDef.indices + ":" + createAttributesKey(primitiveDef.attributes) + ":" + primitiveDef.mode;
    }
    if (primitiveDef.targets !== void 0) {
      for (let i2 = 0, il = primitiveDef.targets.length; i2 < il; i2++) {
        geometryKey += ":" + createAttributesKey(primitiveDef.targets[i2]);
      }
    }
    return geometryKey;
  }
  function createAttributesKey(attributes) {
    let attributesKey = "";
    const keys = Object.keys(attributes).sort();
    for (let i2 = 0, il = keys.length; i2 < il; i2++) {
      attributesKey += keys[i2] + ":" + attributes[keys[i2]] + ";";
    }
    return attributesKey;
  }
  function getNormalizedComponentScale(constructor) {
    switch (constructor) {
      case Int8Array:
        return 1 / 127;
      case Uint8Array:
        return 1 / 255;
      case Int16Array:
        return 1 / 32767;
      case Uint16Array:
        return 1 / 65535;
      default:
        throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
    }
  }
  function getImageURIMimeType(uri) {
    if (uri.search(/\.jpe?g($|\?)/i) > 0 || uri.search(/^data\:image\/jpeg/) === 0) return "image/jpeg";
    if (uri.search(/\.webp($|\?)/i) > 0 || uri.search(/^data\:image\/webp/) === 0) return "image/webp";
    return "image/png";
  }
  var _identityMatrix = new import_three2.Matrix4();
  var GLTFParser = class {
    constructor(json = {}, options = {}) {
      this.json = json;
      this.extensions = {};
      this.plugins = {};
      this.options = options;
      this.cache = new GLTFRegistry();
      this.associations = /* @__PURE__ */ new Map();
      this.primitiveCache = {};
      this.nodeCache = {};
      this.meshCache = { refs: {}, uses: {} };
      this.cameraCache = { refs: {}, uses: {} };
      this.lightCache = { refs: {}, uses: {} };
      this.sourceCache = {};
      this.textureCache = {};
      this.nodeNamesUsed = {};
      let isSafari = false;
      let isFirefox = false;
      let firefoxVersion = -1;
      if (typeof navigator !== "undefined") {
        isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent) === true;
        isFirefox = navigator.userAgent.indexOf("Firefox") > -1;
        firefoxVersion = isFirefox ? navigator.userAgent.match(/Firefox\/([0-9]+)\./)[1] : -1;
      }
      if (typeof createImageBitmap === "undefined" || isSafari || isFirefox && firefoxVersion < 98) {
        this.textureLoader = new import_three2.TextureLoader(this.options.manager);
      } else {
        this.textureLoader = new import_three2.ImageBitmapLoader(this.options.manager);
      }
      this.textureLoader.setCrossOrigin(this.options.crossOrigin);
      this.textureLoader.setRequestHeader(this.options.requestHeader);
      this.fileLoader = new import_three2.FileLoader(this.options.manager);
      this.fileLoader.setResponseType("arraybuffer");
      if (this.options.crossOrigin === "use-credentials") {
        this.fileLoader.setWithCredentials(true);
      }
    }
    setExtensions(extensions) {
      this.extensions = extensions;
    }
    setPlugins(plugins) {
      this.plugins = plugins;
    }
    parse(onLoad, onError) {
      const parser = this;
      const json = this.json;
      const extensions = this.extensions;
      this.cache.removeAll();
      this.nodeCache = {};
      this._invokeAll(function(ext) {
        return ext._markDefs && ext._markDefs();
      });
      Promise.all(this._invokeAll(function(ext) {
        return ext.beforeRoot && ext.beforeRoot();
      })).then(function() {
        return Promise.all([
          parser.getDependencies("scene"),
          parser.getDependencies("animation"),
          parser.getDependencies("camera")
        ]);
      }).then(function(dependencies) {
        const result = {
          scene: dependencies[0][json.scene || 0],
          scenes: dependencies[0],
          animations: dependencies[1],
          cameras: dependencies[2],
          asset: json.asset,
          parser,
          userData: {}
        };
        addUnknownExtensionsToUserData(extensions, result, json);
        assignExtrasToUserData(result, json);
        return Promise.all(parser._invokeAll(function(ext) {
          return ext.afterRoot && ext.afterRoot(result);
        })).then(function() {
          onLoad(result);
        });
      }).catch(onError);
    }
    /**
     * Marks the special nodes/meshes in json for efficient parse.
     */
    _markDefs() {
      const nodeDefs = this.json.nodes || [];
      const skinDefs = this.json.skins || [];
      const meshDefs = this.json.meshes || [];
      for (let skinIndex = 0, skinLength = skinDefs.length; skinIndex < skinLength; skinIndex++) {
        const joints = skinDefs[skinIndex].joints;
        for (let i2 = 0, il = joints.length; i2 < il; i2++) {
          nodeDefs[joints[i2]].isBone = true;
        }
      }
      for (let nodeIndex = 0, nodeLength = nodeDefs.length; nodeIndex < nodeLength; nodeIndex++) {
        const nodeDef = nodeDefs[nodeIndex];
        if (nodeDef.mesh !== void 0) {
          this._addNodeRef(this.meshCache, nodeDef.mesh);
          if (nodeDef.skin !== void 0) {
            meshDefs[nodeDef.mesh].isSkinnedMesh = true;
          }
        }
        if (nodeDef.camera !== void 0) {
          this._addNodeRef(this.cameraCache, nodeDef.camera);
        }
      }
    }
    /**
     * Counts references to shared node / Object3D resources. These resources
     * can be reused, or "instantiated", at multiple nodes in the scene
     * hierarchy. Mesh, Camera, and Light instances are instantiated and must
     * be marked. Non-scenegraph resources (like Materials, Geometries, and
     * Textures) can be reused directly and are not marked here.
     *
     * Example: CesiumMilkTruck sample model reuses "Wheel" meshes.
     */
    _addNodeRef(cache, index) {
      if (index === void 0) return;
      if (cache.refs[index] === void 0) {
        cache.refs[index] = cache.uses[index] = 0;
      }
      cache.refs[index]++;
    }
    /** Returns a reference to a shared resource, cloning it if necessary. */
    _getNodeRef(cache, index, object) {
      if (cache.refs[index] <= 1) return object;
      const ref = object.clone();
      const updateMappings = (original, clone2) => {
        const mappings = this.associations.get(original);
        if (mappings != null) {
          this.associations.set(clone2, mappings);
        }
        for (const [i2, child] of original.children.entries()) {
          updateMappings(child, clone2.children[i2]);
        }
      };
      updateMappings(object, ref);
      ref.name += "_instance_" + cache.uses[index]++;
      return ref;
    }
    _invokeOne(func) {
      const extensions = Object.values(this.plugins);
      extensions.push(this);
      for (let i2 = 0; i2 < extensions.length; i2++) {
        const result = func(extensions[i2]);
        if (result) return result;
      }
      return null;
    }
    _invokeAll(func) {
      const extensions = Object.values(this.plugins);
      extensions.unshift(this);
      const pending = [];
      for (let i2 = 0; i2 < extensions.length; i2++) {
        const result = func(extensions[i2]);
        if (result) pending.push(result);
      }
      return pending;
    }
    /**
     * Requests the specified dependency asynchronously, with caching.
     * @param {string} type
     * @param {number} index
     * @return {Promise<Object3D|Material|THREE.Texture|AnimationClip|ArrayBuffer|Object>}
     */
    getDependency(type, index) {
      const cacheKey = type + ":" + index;
      let dependency = this.cache.get(cacheKey);
      if (!dependency) {
        switch (type) {
          case "scene":
            dependency = this.loadScene(index);
            break;
          case "node":
            dependency = this._invokeOne(function(ext) {
              return ext.loadNode && ext.loadNode(index);
            });
            break;
          case "mesh":
            dependency = this._invokeOne(function(ext) {
              return ext.loadMesh && ext.loadMesh(index);
            });
            break;
          case "accessor":
            dependency = this.loadAccessor(index);
            break;
          case "bufferView":
            dependency = this._invokeOne(function(ext) {
              return ext.loadBufferView && ext.loadBufferView(index);
            });
            break;
          case "buffer":
            dependency = this.loadBuffer(index);
            break;
          case "material":
            dependency = this._invokeOne(function(ext) {
              return ext.loadMaterial && ext.loadMaterial(index);
            });
            break;
          case "texture":
            dependency = this._invokeOne(function(ext) {
              return ext.loadTexture && ext.loadTexture(index);
            });
            break;
          case "skin":
            dependency = this.loadSkin(index);
            break;
          case "animation":
            dependency = this._invokeOne(function(ext) {
              return ext.loadAnimation && ext.loadAnimation(index);
            });
            break;
          case "camera":
            dependency = this.loadCamera(index);
            break;
          default:
            dependency = this._invokeOne(function(ext) {
              return ext != this && ext.getDependency && ext.getDependency(type, index);
            });
            if (!dependency) {
              throw new Error("Unknown type: " + type);
            }
            break;
        }
        this.cache.add(cacheKey, dependency);
      }
      return dependency;
    }
    /**
     * Requests all dependencies of the specified type asynchronously, with caching.
     * @param {string} type
     * @return {Promise<Array<Object>>}
     */
    getDependencies(type) {
      let dependencies = this.cache.get(type);
      if (!dependencies) {
        const parser = this;
        const defs = this.json[type + (type === "mesh" ? "es" : "s")] || [];
        dependencies = Promise.all(defs.map(function(def, index) {
          return parser.getDependency(type, index);
        }));
        this.cache.add(type, dependencies);
      }
      return dependencies;
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
     * @param {number} bufferIndex
     * @return {Promise<ArrayBuffer>}
     */
    loadBuffer(bufferIndex) {
      const bufferDef = this.json.buffers[bufferIndex];
      const loader = this.fileLoader;
      if (bufferDef.type && bufferDef.type !== "arraybuffer") {
        throw new Error("THREE.GLTFLoader: " + bufferDef.type + " buffer type is not supported.");
      }
      if (bufferDef.uri === void 0 && bufferIndex === 0) {
        return Promise.resolve(this.extensions[EXTENSIONS.KHR_BINARY_GLTF].body);
      }
      const options = this.options;
      return new Promise(function(resolve, reject) {
        loader.load(import_three2.LoaderUtils.resolveURL(bufferDef.uri, options.path), resolve, void 0, function() {
          reject(new Error('THREE.GLTFLoader: Failed to load buffer "' + bufferDef.uri + '".'));
        });
      });
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
     * @param {number} bufferViewIndex
     * @return {Promise<ArrayBuffer>}
     */
    loadBufferView(bufferViewIndex) {
      const bufferViewDef = this.json.bufferViews[bufferViewIndex];
      return this.getDependency("buffer", bufferViewDef.buffer).then(function(buffer) {
        const byteLength = bufferViewDef.byteLength || 0;
        const byteOffset = bufferViewDef.byteOffset || 0;
        return buffer.slice(byteOffset, byteOffset + byteLength);
      });
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#accessors
     * @param {number} accessorIndex
     * @return {Promise<BufferAttribute|InterleavedBufferAttribute>}
     */
    loadAccessor(accessorIndex) {
      const parser = this;
      const json = this.json;
      const accessorDef = this.json.accessors[accessorIndex];
      if (accessorDef.bufferView === void 0 && accessorDef.sparse === void 0) {
        const itemSize = WEBGL_TYPE_SIZES[accessorDef.type];
        const TypedArray = WEBGL_COMPONENT_TYPES[accessorDef.componentType];
        const normalized = accessorDef.normalized === true;
        const array = new TypedArray(accessorDef.count * itemSize);
        return Promise.resolve(new import_three2.BufferAttribute(array, itemSize, normalized));
      }
      const pendingBufferViews = [];
      if (accessorDef.bufferView !== void 0) {
        pendingBufferViews.push(this.getDependency("bufferView", accessorDef.bufferView));
      } else {
        pendingBufferViews.push(null);
      }
      if (accessorDef.sparse !== void 0) {
        pendingBufferViews.push(this.getDependency("bufferView", accessorDef.sparse.indices.bufferView));
        pendingBufferViews.push(this.getDependency("bufferView", accessorDef.sparse.values.bufferView));
      }
      return Promise.all(pendingBufferViews).then(function(bufferViews) {
        const bufferView = bufferViews[0];
        const itemSize = WEBGL_TYPE_SIZES[accessorDef.type];
        const TypedArray = WEBGL_COMPONENT_TYPES[accessorDef.componentType];
        const elementBytes = TypedArray.BYTES_PER_ELEMENT;
        const itemBytes = elementBytes * itemSize;
        const byteOffset = accessorDef.byteOffset || 0;
        const byteStride = accessorDef.bufferView !== void 0 ? json.bufferViews[accessorDef.bufferView].byteStride : void 0;
        const normalized = accessorDef.normalized === true;
        let array, bufferAttribute;
        if (byteStride && byteStride !== itemBytes) {
          const ibSlice = Math.floor(byteOffset / byteStride);
          const ibCacheKey = "InterleavedBuffer:" + accessorDef.bufferView + ":" + accessorDef.componentType + ":" + ibSlice + ":" + accessorDef.count;
          let ib = parser.cache.get(ibCacheKey);
          if (!ib) {
            array = new TypedArray(bufferView, ibSlice * byteStride, accessorDef.count * byteStride / elementBytes);
            ib = new import_three2.InterleavedBuffer(array, byteStride / elementBytes);
            parser.cache.add(ibCacheKey, ib);
          }
          bufferAttribute = new import_three2.InterleavedBufferAttribute(ib, itemSize, byteOffset % byteStride / elementBytes, normalized);
        } else {
          if (bufferView === null) {
            array = new TypedArray(accessorDef.count * itemSize);
          } else {
            array = new TypedArray(bufferView, byteOffset, accessorDef.count * itemSize);
          }
          bufferAttribute = new import_three2.BufferAttribute(array, itemSize, normalized);
        }
        if (accessorDef.sparse !== void 0) {
          const itemSizeIndices = WEBGL_TYPE_SIZES.SCALAR;
          const TypedArrayIndices = WEBGL_COMPONENT_TYPES[accessorDef.sparse.indices.componentType];
          const byteOffsetIndices = accessorDef.sparse.indices.byteOffset || 0;
          const byteOffsetValues = accessorDef.sparse.values.byteOffset || 0;
          const sparseIndices = new TypedArrayIndices(bufferViews[1], byteOffsetIndices, accessorDef.sparse.count * itemSizeIndices);
          const sparseValues = new TypedArray(bufferViews[2], byteOffsetValues, accessorDef.sparse.count * itemSize);
          if (bufferView !== null) {
            bufferAttribute = new import_three2.BufferAttribute(bufferAttribute.array.slice(), bufferAttribute.itemSize, bufferAttribute.normalized);
          }
          for (let i2 = 0, il = sparseIndices.length; i2 < il; i2++) {
            const index = sparseIndices[i2];
            bufferAttribute.setX(index, sparseValues[i2 * itemSize]);
            if (itemSize >= 2) bufferAttribute.setY(index, sparseValues[i2 * itemSize + 1]);
            if (itemSize >= 3) bufferAttribute.setZ(index, sparseValues[i2 * itemSize + 2]);
            if (itemSize >= 4) bufferAttribute.setW(index, sparseValues[i2 * itemSize + 3]);
            if (itemSize >= 5) throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
          }
        }
        return bufferAttribute;
      });
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#textures
     * @param {number} textureIndex
     * @return {Promise<THREE.Texture|null>}
     */
    loadTexture(textureIndex) {
      const json = this.json;
      const options = this.options;
      const textureDef = json.textures[textureIndex];
      const sourceIndex = textureDef.source;
      const sourceDef = json.images[sourceIndex];
      let loader = this.textureLoader;
      if (sourceDef.uri) {
        const handler = options.manager.getHandler(sourceDef.uri);
        if (handler !== null) loader = handler;
      }
      return this.loadTextureImage(textureIndex, sourceIndex, loader);
    }
    loadTextureImage(textureIndex, sourceIndex, loader) {
      const parser = this;
      const json = this.json;
      const textureDef = json.textures[textureIndex];
      const sourceDef = json.images[sourceIndex];
      const cacheKey = (sourceDef.uri || sourceDef.bufferView) + ":" + textureDef.sampler;
      if (this.textureCache[cacheKey]) {
        return this.textureCache[cacheKey];
      }
      const promise = this.loadImageSource(sourceIndex, loader).then(function(texture) {
        texture.flipY = false;
        texture.name = textureDef.name || sourceDef.name || "";
        if (texture.name === "" && typeof sourceDef.uri === "string" && sourceDef.uri.startsWith("data:image/") === false) {
          texture.name = sourceDef.uri;
        }
        const samplers = json.samplers || {};
        const sampler = samplers[textureDef.sampler] || {};
        texture.magFilter = WEBGL_FILTERS[sampler.magFilter] || import_three2.LinearFilter;
        texture.minFilter = WEBGL_FILTERS[sampler.minFilter] || import_three2.LinearMipmapLinearFilter;
        texture.wrapS = WEBGL_WRAPPINGS[sampler.wrapS] || import_three2.RepeatWrapping;
        texture.wrapT = WEBGL_WRAPPINGS[sampler.wrapT] || import_three2.RepeatWrapping;
        parser.associations.set(texture, { textures: textureIndex });
        return texture;
      }).catch(function() {
        return null;
      });
      this.textureCache[cacheKey] = promise;
      return promise;
    }
    loadImageSource(sourceIndex, loader) {
      const parser = this;
      const json = this.json;
      const options = this.options;
      if (this.sourceCache[sourceIndex] !== void 0) {
        return this.sourceCache[sourceIndex].then((texture) => texture.clone());
      }
      const sourceDef = json.images[sourceIndex];
      const URL2 = self.URL || self.webkitURL;
      let sourceURI = sourceDef.uri || "";
      let isObjectURL = false;
      if (sourceDef.bufferView !== void 0) {
        sourceURI = parser.getDependency("bufferView", sourceDef.bufferView).then(function(bufferView) {
          isObjectURL = true;
          const blob = new Blob([bufferView], { type: sourceDef.mimeType });
          sourceURI = URL2.createObjectURL(blob);
          return sourceURI;
        });
      } else if (sourceDef.uri === void 0) {
        throw new Error("THREE.GLTFLoader: Image " + sourceIndex + " is missing URI and bufferView");
      }
      const promise = Promise.resolve(sourceURI).then(function(sourceURI2) {
        return new Promise(function(resolve, reject) {
          let onLoad = resolve;
          if (loader.isImageBitmapLoader === true) {
            onLoad = function(imageBitmap) {
              const texture = new import_three2.Texture(imageBitmap);
              texture.needsUpdate = true;
              resolve(texture);
            };
          }
          loader.load(import_three2.LoaderUtils.resolveURL(sourceURI2, options.path), onLoad, void 0, reject);
        });
      }).then(function(texture) {
        if (isObjectURL === true) {
          URL2.revokeObjectURL(sourceURI);
        }
        texture.userData.mimeType = sourceDef.mimeType || getImageURIMimeType(sourceDef.uri);
        return texture;
      }).catch(function(error) {
        console.error("THREE.GLTFLoader: Couldn't load texture", sourceURI);
        throw error;
      });
      this.sourceCache[sourceIndex] = promise;
      return promise;
    }
    /**
     * Asynchronously assigns a texture to the given material parameters.
     * @param {Object} materialParams
     * @param {string} mapName
     * @param {Object} mapDef
     * @return {Promise<Texture>}
     */
    assignTexture(materialParams, mapName, mapDef, colorSpace) {
      const parser = this;
      return this.getDependency("texture", mapDef.index).then(function(texture) {
        if (!texture) return null;
        if (mapDef.texCoord !== void 0 && mapDef.texCoord > 0) {
          texture = texture.clone();
          texture.channel = mapDef.texCoord;
        }
        if (parser.extensions[EXTENSIONS.KHR_TEXTURE_TRANSFORM]) {
          const transform = mapDef.extensions !== void 0 ? mapDef.extensions[EXTENSIONS.KHR_TEXTURE_TRANSFORM] : void 0;
          if (transform) {
            const gltfReference = parser.associations.get(texture);
            texture = parser.extensions[EXTENSIONS.KHR_TEXTURE_TRANSFORM].extendTexture(texture, transform);
            parser.associations.set(texture, gltfReference);
          }
        }
        if (colorSpace !== void 0) {
          texture.colorSpace = colorSpace;
        }
        materialParams[mapName] = texture;
        return texture;
      });
    }
    /**
     * Assigns final material to a Mesh, Line, or Points instance. The instance
     * already has a material (generated from the glTF material options alone)
     * but reuse of the same glTF material may require multiple threejs materials
     * to accommodate different primitive types, defines, etc. New materials will
     * be created if necessary, and reused from a cache.
     * @param  {Object3D} mesh Mesh, Line, or Points instance.
     */
    assignFinalMaterial(mesh) {
      const geometry = mesh.geometry;
      let material = mesh.material;
      const useDerivativeTangents = geometry.attributes.tangent === void 0;
      const useVertexColors = geometry.attributes.color !== void 0;
      const useFlatShading = geometry.attributes.normal === void 0;
      if (mesh.isPoints) {
        const cacheKey = "PointsMaterial:" + material.uuid;
        let pointsMaterial = this.cache.get(cacheKey);
        if (!pointsMaterial) {
          pointsMaterial = new import_three2.PointsMaterial();
          import_three2.Material.prototype.copy.call(pointsMaterial, material);
          pointsMaterial.color.copy(material.color);
          pointsMaterial.map = material.map;
          pointsMaterial.sizeAttenuation = false;
          this.cache.add(cacheKey, pointsMaterial);
        }
        material = pointsMaterial;
      } else if (mesh.isLine) {
        const cacheKey = "LineBasicMaterial:" + material.uuid;
        let lineMaterial = this.cache.get(cacheKey);
        if (!lineMaterial) {
          lineMaterial = new import_three2.LineBasicMaterial();
          import_three2.Material.prototype.copy.call(lineMaterial, material);
          lineMaterial.color.copy(material.color);
          lineMaterial.map = material.map;
          this.cache.add(cacheKey, lineMaterial);
        }
        material = lineMaterial;
      }
      if (useDerivativeTangents || useVertexColors || useFlatShading) {
        let cacheKey = "ClonedMaterial:" + material.uuid + ":";
        if (useDerivativeTangents) cacheKey += "derivative-tangents:";
        if (useVertexColors) cacheKey += "vertex-colors:";
        if (useFlatShading) cacheKey += "flat-shading:";
        let cachedMaterial = this.cache.get(cacheKey);
        if (!cachedMaterial) {
          cachedMaterial = material.clone();
          if (useVertexColors) cachedMaterial.vertexColors = true;
          if (useFlatShading) cachedMaterial.flatShading = true;
          if (useDerivativeTangents) {
            if (cachedMaterial.normalScale) cachedMaterial.normalScale.y *= -1;
            if (cachedMaterial.clearcoatNormalScale) cachedMaterial.clearcoatNormalScale.y *= -1;
          }
          this.cache.add(cacheKey, cachedMaterial);
          this.associations.set(cachedMaterial, this.associations.get(material));
        }
        material = cachedMaterial;
      }
      mesh.material = material;
    }
    getMaterialType() {
      return import_three2.MeshStandardMaterial;
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
     * @param {number} materialIndex
     * @return {Promise<Material>}
     */
    loadMaterial(materialIndex) {
      const parser = this;
      const json = this.json;
      const extensions = this.extensions;
      const materialDef = json.materials[materialIndex];
      let materialType;
      const materialParams = {};
      const materialExtensions = materialDef.extensions || {};
      const pending = [];
      if (materialExtensions[EXTENSIONS.KHR_MATERIALS_UNLIT]) {
        const kmuExtension = extensions[EXTENSIONS.KHR_MATERIALS_UNLIT];
        materialType = kmuExtension.getMaterialType();
        pending.push(kmuExtension.extendParams(materialParams, materialDef, parser));
      } else {
        const metallicRoughness = materialDef.pbrMetallicRoughness || {};
        materialParams.color = new import_three2.Color(1, 1, 1);
        materialParams.opacity = 1;
        if (Array.isArray(metallicRoughness.baseColorFactor)) {
          const array = metallicRoughness.baseColorFactor;
          materialParams.color.setRGB(array[0], array[1], array[2], import_three2.LinearSRGBColorSpace);
          materialParams.opacity = array[3];
        }
        if (metallicRoughness.baseColorTexture !== void 0) {
          pending.push(parser.assignTexture(materialParams, "map", metallicRoughness.baseColorTexture, import_three2.SRGBColorSpace));
        }
        materialParams.metalness = metallicRoughness.metallicFactor !== void 0 ? metallicRoughness.metallicFactor : 1;
        materialParams.roughness = metallicRoughness.roughnessFactor !== void 0 ? metallicRoughness.roughnessFactor : 1;
        if (metallicRoughness.metallicRoughnessTexture !== void 0) {
          pending.push(parser.assignTexture(materialParams, "metalnessMap", metallicRoughness.metallicRoughnessTexture));
          pending.push(parser.assignTexture(materialParams, "roughnessMap", metallicRoughness.metallicRoughnessTexture));
        }
        materialType = this._invokeOne(function(ext) {
          return ext.getMaterialType && ext.getMaterialType(materialIndex);
        });
        pending.push(Promise.all(this._invokeAll(function(ext) {
          return ext.extendMaterialParams && ext.extendMaterialParams(materialIndex, materialParams);
        })));
      }
      if (materialDef.doubleSided === true) {
        materialParams.side = import_three2.DoubleSide;
      }
      const alphaMode = materialDef.alphaMode || ALPHA_MODES.OPAQUE;
      if (alphaMode === ALPHA_MODES.BLEND) {
        materialParams.transparent = true;
        materialParams.depthWrite = false;
      } else {
        materialParams.transparent = false;
        if (alphaMode === ALPHA_MODES.MASK) {
          materialParams.alphaTest = materialDef.alphaCutoff !== void 0 ? materialDef.alphaCutoff : 0.5;
        }
      }
      if (materialDef.normalTexture !== void 0 && materialType !== import_three2.MeshBasicMaterial) {
        pending.push(parser.assignTexture(materialParams, "normalMap", materialDef.normalTexture));
        materialParams.normalScale = new import_three2.Vector2(1, 1);
        if (materialDef.normalTexture.scale !== void 0) {
          const scale = materialDef.normalTexture.scale;
          materialParams.normalScale.set(scale, scale);
        }
      }
      if (materialDef.occlusionTexture !== void 0 && materialType !== import_three2.MeshBasicMaterial) {
        pending.push(parser.assignTexture(materialParams, "aoMap", materialDef.occlusionTexture));
        if (materialDef.occlusionTexture.strength !== void 0) {
          materialParams.aoMapIntensity = materialDef.occlusionTexture.strength;
        }
      }
      if (materialDef.emissiveFactor !== void 0 && materialType !== import_three2.MeshBasicMaterial) {
        const emissiveFactor = materialDef.emissiveFactor;
        materialParams.emissive = new import_three2.Color().setRGB(emissiveFactor[0], emissiveFactor[1], emissiveFactor[2], import_three2.LinearSRGBColorSpace);
      }
      if (materialDef.emissiveTexture !== void 0 && materialType !== import_three2.MeshBasicMaterial) {
        pending.push(parser.assignTexture(materialParams, "emissiveMap", materialDef.emissiveTexture, import_three2.SRGBColorSpace));
      }
      return Promise.all(pending).then(function() {
        const material = new materialType(materialParams);
        if (materialDef.name) material.name = materialDef.name;
        assignExtrasToUserData(material, materialDef);
        parser.associations.set(material, { materials: materialIndex });
        if (materialDef.extensions) addUnknownExtensionsToUserData(extensions, material, materialDef);
        return material;
      });
    }
    /** When Object3D instances are targeted by animation, they need unique names. */
    createUniqueName(originalName) {
      const sanitizedName = import_three2.PropertyBinding.sanitizeNodeName(originalName || "");
      if (sanitizedName in this.nodeNamesUsed) {
        return sanitizedName + "_" + ++this.nodeNamesUsed[sanitizedName];
      } else {
        this.nodeNamesUsed[sanitizedName] = 0;
        return sanitizedName;
      }
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#geometry
     *
     * Creates BufferGeometries from primitives.
     *
     * @param {Array<GLTF.Primitive>} primitives
     * @return {Promise<Array<BufferGeometry>>}
     */
    loadGeometries(primitives) {
      const parser = this;
      const extensions = this.extensions;
      const cache = this.primitiveCache;
      function createDracoPrimitive(primitive) {
        return extensions[EXTENSIONS.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(primitive, parser).then(function(geometry) {
          return addPrimitiveAttributes(geometry, primitive, parser);
        });
      }
      const pending = [];
      for (let i2 = 0, il = primitives.length; i2 < il; i2++) {
        const primitive = primitives[i2];
        const cacheKey = createPrimitiveKey(primitive);
        const cached = cache[cacheKey];
        if (cached) {
          pending.push(cached.promise);
        } else {
          let geometryPromise;
          if (primitive.extensions && primitive.extensions[EXTENSIONS.KHR_DRACO_MESH_COMPRESSION]) {
            geometryPromise = createDracoPrimitive(primitive);
          } else {
            geometryPromise = addPrimitiveAttributes(new import_three2.BufferGeometry(), primitive, parser);
          }
          cache[cacheKey] = { primitive, promise: geometryPromise };
          pending.push(geometryPromise);
        }
      }
      return Promise.all(pending);
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#meshes
     * @param {number} meshIndex
     * @return {Promise<Group|Mesh|SkinnedMesh>}
     */
    loadMesh(meshIndex) {
      const parser = this;
      const json = this.json;
      const extensions = this.extensions;
      const meshDef = json.meshes[meshIndex];
      const primitives = meshDef.primitives;
      const pending = [];
      for (let i2 = 0, il = primitives.length; i2 < il; i2++) {
        const material = primitives[i2].material === void 0 ? createDefaultMaterial(this.cache) : this.getDependency("material", primitives[i2].material);
        pending.push(material);
      }
      pending.push(parser.loadGeometries(primitives));
      return Promise.all(pending).then(function(results) {
        const materials = results.slice(0, results.length - 1);
        const geometries = results[results.length - 1];
        const meshes = [];
        for (let i2 = 0, il = geometries.length; i2 < il; i2++) {
          const geometry = geometries[i2];
          const primitive = primitives[i2];
          let mesh;
          const material = materials[i2];
          if (primitive.mode === WEBGL_CONSTANTS.TRIANGLES || primitive.mode === WEBGL_CONSTANTS.TRIANGLE_STRIP || primitive.mode === WEBGL_CONSTANTS.TRIANGLE_FAN || primitive.mode === void 0) {
            mesh = meshDef.isSkinnedMesh === true ? new import_three2.SkinnedMesh(geometry, material) : new import_three2.Mesh(geometry, material);
            if (mesh.isSkinnedMesh === true) {
              mesh.normalizeSkinWeights();
            }
            if (primitive.mode === WEBGL_CONSTANTS.TRIANGLE_STRIP) {
              mesh.geometry = toTrianglesDrawMode(mesh.geometry, import_three2.TriangleStripDrawMode);
            } else if (primitive.mode === WEBGL_CONSTANTS.TRIANGLE_FAN) {
              mesh.geometry = toTrianglesDrawMode(mesh.geometry, import_three2.TriangleFanDrawMode);
            }
          } else if (primitive.mode === WEBGL_CONSTANTS.LINES) {
            mesh = new import_three2.LineSegments(geometry, material);
          } else if (primitive.mode === WEBGL_CONSTANTS.LINE_STRIP) {
            mesh = new import_three2.Line(geometry, material);
          } else if (primitive.mode === WEBGL_CONSTANTS.LINE_LOOP) {
            mesh = new import_three2.LineLoop(geometry, material);
          } else if (primitive.mode === WEBGL_CONSTANTS.POINTS) {
            mesh = new import_three2.Points(geometry, material);
          } else {
            throw new Error("THREE.GLTFLoader: Primitive mode unsupported: " + primitive.mode);
          }
          if (Object.keys(mesh.geometry.morphAttributes).length > 0) {
            updateMorphTargets(mesh, meshDef);
          }
          mesh.name = parser.createUniqueName(meshDef.name || "mesh_" + meshIndex);
          assignExtrasToUserData(mesh, meshDef);
          if (primitive.extensions) addUnknownExtensionsToUserData(extensions, mesh, primitive);
          parser.assignFinalMaterial(mesh);
          meshes.push(mesh);
        }
        for (let i2 = 0, il = meshes.length; i2 < il; i2++) {
          parser.associations.set(meshes[i2], {
            meshes: meshIndex,
            primitives: i2
          });
        }
        if (meshes.length === 1) {
          if (meshDef.extensions) addUnknownExtensionsToUserData(extensions, meshes[0], meshDef);
          return meshes[0];
        }
        const group = new import_three2.Group();
        if (meshDef.extensions) addUnknownExtensionsToUserData(extensions, group, meshDef);
        parser.associations.set(group, { meshes: meshIndex });
        for (let i2 = 0, il = meshes.length; i2 < il; i2++) {
          group.add(meshes[i2]);
        }
        return group;
      });
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#cameras
     * @param {number} cameraIndex
     * @return {Promise<THREE.Camera>}
     */
    loadCamera(cameraIndex) {
      let camera;
      const cameraDef = this.json.cameras[cameraIndex];
      const params = cameraDef[cameraDef.type];
      if (!params) {
        console.warn("THREE.GLTFLoader: Missing camera parameters.");
        return;
      }
      if (cameraDef.type === "perspective") {
        camera = new import_three2.PerspectiveCamera(import_three2.MathUtils.radToDeg(params.yfov), params.aspectRatio || 1, params.znear || 1, params.zfar || 2e6);
      } else if (cameraDef.type === "orthographic") {
        camera = new import_three2.OrthographicCamera(-params.xmag, params.xmag, params.ymag, -params.ymag, params.znear, params.zfar);
      }
      if (cameraDef.name) camera.name = this.createUniqueName(cameraDef.name);
      assignExtrasToUserData(camera, cameraDef);
      return Promise.resolve(camera);
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
     * @param {number} skinIndex
     * @return {Promise<Skeleton>}
     */
    loadSkin(skinIndex) {
      const skinDef = this.json.skins[skinIndex];
      const pending = [];
      for (let i2 = 0, il = skinDef.joints.length; i2 < il; i2++) {
        pending.push(this._loadNodeShallow(skinDef.joints[i2]));
      }
      if (skinDef.inverseBindMatrices !== void 0) {
        pending.push(this.getDependency("accessor", skinDef.inverseBindMatrices));
      } else {
        pending.push(null);
      }
      return Promise.all(pending).then(function(results) {
        const inverseBindMatrices = results.pop();
        const jointNodes = results;
        const bones = [];
        const boneInverses = [];
        for (let i2 = 0, il = jointNodes.length; i2 < il; i2++) {
          const jointNode = jointNodes[i2];
          if (jointNode) {
            bones.push(jointNode);
            const mat = new import_three2.Matrix4();
            if (inverseBindMatrices !== null) {
              mat.fromArray(inverseBindMatrices.array, i2 * 16);
            }
            boneInverses.push(mat);
          } else {
            console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', skinDef.joints[i2]);
          }
        }
        return new import_three2.Skeleton(bones, boneInverses);
      });
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#animations
     * @param {number} animationIndex
     * @return {Promise<AnimationClip>}
     */
    loadAnimation(animationIndex) {
      const json = this.json;
      const parser = this;
      const animationDef = json.animations[animationIndex];
      const animationName = animationDef.name ? animationDef.name : "animation_" + animationIndex;
      const pendingNodes = [];
      const pendingInputAccessors = [];
      const pendingOutputAccessors = [];
      const pendingSamplers = [];
      const pendingTargets = [];
      for (let i2 = 0, il = animationDef.channels.length; i2 < il; i2++) {
        const channel = animationDef.channels[i2];
        const sampler = animationDef.samplers[channel.sampler];
        const target = channel.target;
        const name = target.node;
        const input = animationDef.parameters !== void 0 ? animationDef.parameters[sampler.input] : sampler.input;
        const output = animationDef.parameters !== void 0 ? animationDef.parameters[sampler.output] : sampler.output;
        if (target.node === void 0) continue;
        pendingNodes.push(this.getDependency("node", name));
        pendingInputAccessors.push(this.getDependency("accessor", input));
        pendingOutputAccessors.push(this.getDependency("accessor", output));
        pendingSamplers.push(sampler);
        pendingTargets.push(target);
      }
      return Promise.all([
        Promise.all(pendingNodes),
        Promise.all(pendingInputAccessors),
        Promise.all(pendingOutputAccessors),
        Promise.all(pendingSamplers),
        Promise.all(pendingTargets)
      ]).then(function(dependencies) {
        const nodes = dependencies[0];
        const inputAccessors = dependencies[1];
        const outputAccessors = dependencies[2];
        const samplers = dependencies[3];
        const targets = dependencies[4];
        const tracks = [];
        for (let i2 = 0, il = nodes.length; i2 < il; i2++) {
          const node = nodes[i2];
          const inputAccessor = inputAccessors[i2];
          const outputAccessor = outputAccessors[i2];
          const sampler = samplers[i2];
          const target = targets[i2];
          if (node === void 0) continue;
          if (node.updateMatrix) {
            node.updateMatrix();
          }
          const createdTracks = parser._createAnimationTracks(node, inputAccessor, outputAccessor, sampler, target);
          if (createdTracks) {
            for (let k = 0; k < createdTracks.length; k++) {
              tracks.push(createdTracks[k]);
            }
          }
        }
        return new import_three2.AnimationClip(animationName, void 0, tracks);
      });
    }
    createNodeMesh(nodeIndex) {
      const json = this.json;
      const parser = this;
      const nodeDef = json.nodes[nodeIndex];
      if (nodeDef.mesh === void 0) return null;
      return parser.getDependency("mesh", nodeDef.mesh).then(function(mesh) {
        const node = parser._getNodeRef(parser.meshCache, nodeDef.mesh, mesh);
        if (nodeDef.weights !== void 0) {
          node.traverse(function(o) {
            if (!o.isMesh) return;
            for (let i2 = 0, il = nodeDef.weights.length; i2 < il; i2++) {
              o.morphTargetInfluences[i2] = nodeDef.weights[i2];
            }
          });
        }
        return node;
      });
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#nodes-and-hierarchy
     * @param {number} nodeIndex
     * @return {Promise<Object3D>}
     */
    loadNode(nodeIndex) {
      const json = this.json;
      const parser = this;
      const nodeDef = json.nodes[nodeIndex];
      const nodePending = parser._loadNodeShallow(nodeIndex);
      const childPending = [];
      const childrenDef = nodeDef.children || [];
      for (let i2 = 0, il = childrenDef.length; i2 < il; i2++) {
        childPending.push(parser.getDependency("node", childrenDef[i2]));
      }
      const skeletonPending = nodeDef.skin === void 0 ? Promise.resolve(null) : parser.getDependency("skin", nodeDef.skin);
      return Promise.all([
        nodePending,
        Promise.all(childPending),
        skeletonPending
      ]).then(function(results) {
        const node = results[0];
        const children = results[1];
        const skeleton = results[2];
        if (skeleton !== null) {
          node.traverse(function(mesh) {
            if (!mesh.isSkinnedMesh) return;
            mesh.bind(skeleton, _identityMatrix);
          });
        }
        for (let i2 = 0, il = children.length; i2 < il; i2++) {
          node.add(children[i2]);
        }
        return node;
      });
    }
    // ._loadNodeShallow() parses a single node.
    // skin and child nodes are created and added in .loadNode() (no '_' prefix).
    _loadNodeShallow(nodeIndex) {
      const json = this.json;
      const extensions = this.extensions;
      const parser = this;
      if (this.nodeCache[nodeIndex] !== void 0) {
        return this.nodeCache[nodeIndex];
      }
      const nodeDef = json.nodes[nodeIndex];
      const nodeName = nodeDef.name ? parser.createUniqueName(nodeDef.name) : "";
      const pending = [];
      const meshPromise = parser._invokeOne(function(ext) {
        return ext.createNodeMesh && ext.createNodeMesh(nodeIndex);
      });
      if (meshPromise) {
        pending.push(meshPromise);
      }
      if (nodeDef.camera !== void 0) {
        pending.push(parser.getDependency("camera", nodeDef.camera).then(function(camera) {
          return parser._getNodeRef(parser.cameraCache, nodeDef.camera, camera);
        }));
      }
      parser._invokeAll(function(ext) {
        return ext.createNodeAttachment && ext.createNodeAttachment(nodeIndex);
      }).forEach(function(promise) {
        pending.push(promise);
      });
      this.nodeCache[nodeIndex] = Promise.all(pending).then(function(objects) {
        let node;
        if (nodeDef.isBone === true) {
          node = new import_three2.Bone();
        } else if (objects.length > 1) {
          node = new import_three2.Group();
        } else if (objects.length === 1) {
          node = objects[0];
        } else {
          node = new import_three2.Object3D();
        }
        if (node !== objects[0]) {
          for (let i2 = 0, il = objects.length; i2 < il; i2++) {
            node.add(objects[i2]);
          }
        }
        if (nodeDef.name) {
          node.userData.name = nodeDef.name;
          node.name = nodeName;
        }
        assignExtrasToUserData(node, nodeDef);
        if (nodeDef.extensions) addUnknownExtensionsToUserData(extensions, node, nodeDef);
        if (nodeDef.matrix !== void 0) {
          const matrix = new import_three2.Matrix4();
          matrix.fromArray(nodeDef.matrix);
          node.applyMatrix4(matrix);
        } else {
          if (nodeDef.translation !== void 0) {
            node.position.fromArray(nodeDef.translation);
          }
          if (nodeDef.rotation !== void 0) {
            node.quaternion.fromArray(nodeDef.rotation);
          }
          if (nodeDef.scale !== void 0) {
            node.scale.fromArray(nodeDef.scale);
          }
        }
        if (!parser.associations.has(node)) {
          parser.associations.set(node, {});
        }
        parser.associations.get(node).nodes = nodeIndex;
        return node;
      });
      return this.nodeCache[nodeIndex];
    }
    /**
     * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#scenes
     * @param {number} sceneIndex
     * @return {Promise<Group>}
     */
    loadScene(sceneIndex) {
      const extensions = this.extensions;
      const sceneDef = this.json.scenes[sceneIndex];
      const parser = this;
      const scene = new import_three2.Group();
      if (sceneDef.name) scene.name = parser.createUniqueName(sceneDef.name);
      assignExtrasToUserData(scene, sceneDef);
      if (sceneDef.extensions) addUnknownExtensionsToUserData(extensions, scene, sceneDef);
      const nodeIds = sceneDef.nodes || [];
      const pending = [];
      for (let i2 = 0, il = nodeIds.length; i2 < il; i2++) {
        pending.push(parser.getDependency("node", nodeIds[i2]));
      }
      return Promise.all(pending).then(function(nodes) {
        for (let i2 = 0, il = nodes.length; i2 < il; i2++) {
          scene.add(nodes[i2]);
        }
        const reduceAssociations = (node) => {
          const reducedAssociations = /* @__PURE__ */ new Map();
          for (const [key, value] of parser.associations) {
            if (key instanceof import_three2.Material || key instanceof import_three2.Texture) {
              reducedAssociations.set(key, value);
            }
          }
          node.traverse((node2) => {
            const mappings = parser.associations.get(node2);
            if (mappings != null) {
              reducedAssociations.set(node2, mappings);
            }
          });
          return reducedAssociations;
        };
        parser.associations = reduceAssociations(scene);
        return scene;
      });
    }
    _createAnimationTracks(node, inputAccessor, outputAccessor, sampler, target) {
      const tracks = [];
      const targetName = node.name ? node.name : node.uuid;
      const targetNames = [];
      if (PATH_PROPERTIES[target.path] === PATH_PROPERTIES.weights) {
        node.traverse(function(object) {
          if (object.morphTargetInfluences) {
            targetNames.push(object.name ? object.name : object.uuid);
          }
        });
      } else {
        targetNames.push(targetName);
      }
      let TypedKeyframeTrack;
      switch (PATH_PROPERTIES[target.path]) {
        case PATH_PROPERTIES.weights:
          TypedKeyframeTrack = import_three2.NumberKeyframeTrack;
          break;
        case PATH_PROPERTIES.rotation:
          TypedKeyframeTrack = import_three2.QuaternionKeyframeTrack;
          break;
        case PATH_PROPERTIES.position:
        case PATH_PROPERTIES.scale:
          TypedKeyframeTrack = import_three2.VectorKeyframeTrack;
          break;
        default:
          switch (outputAccessor.itemSize) {
            case 1:
              TypedKeyframeTrack = import_three2.NumberKeyframeTrack;
              break;
            case 2:
            case 3:
            default:
              TypedKeyframeTrack = import_three2.VectorKeyframeTrack;
              break;
          }
          break;
      }
      const interpolation = sampler.interpolation !== void 0 ? INTERPOLATION[sampler.interpolation] : import_three2.InterpolateLinear;
      const outputArray = this._getArrayFromAccessor(outputAccessor);
      for (let j = 0, jl = targetNames.length; j < jl; j++) {
        const track = new TypedKeyframeTrack(
          targetNames[j] + "." + PATH_PROPERTIES[target.path],
          inputAccessor.array,
          outputArray,
          interpolation
        );
        if (sampler.interpolation === "CUBICSPLINE") {
          this._createCubicSplineTrackInterpolant(track);
        }
        tracks.push(track);
      }
      return tracks;
    }
    _getArrayFromAccessor(accessor) {
      let outputArray = accessor.array;
      if (accessor.normalized) {
        const scale = getNormalizedComponentScale(outputArray.constructor);
        const scaled = new Float32Array(outputArray.length);
        for (let j = 0, jl = outputArray.length; j < jl; j++) {
          scaled[j] = outputArray[j] * scale;
        }
        outputArray = scaled;
      }
      return outputArray;
    }
    _createCubicSplineTrackInterpolant(track) {
      track.createInterpolant = function InterpolantFactoryMethodGLTFCubicSpline(result) {
        const interpolantType = this instanceof import_three2.QuaternionKeyframeTrack ? GLTFCubicSplineQuaternionInterpolant : GLTFCubicSplineInterpolant;
        return new interpolantType(this.times, this.values, this.getValueSize() / 3, result);
      };
      track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = true;
    }
  };
  function computeBounds(geometry, primitiveDef, parser) {
    const attributes = primitiveDef.attributes;
    const box = new import_three2.Box3();
    if (attributes.POSITION !== void 0) {
      const accessor = parser.json.accessors[attributes.POSITION];
      const min = accessor.min;
      const max2 = accessor.max;
      if (min !== void 0 && max2 !== void 0) {
        box.set(
          new import_three2.Vector3(min[0], min[1], min[2]),
          new import_three2.Vector3(max2[0], max2[1], max2[2])
        );
        if (accessor.normalized) {
          const boxScale = getNormalizedComponentScale(WEBGL_COMPONENT_TYPES[accessor.componentType]);
          box.min.multiplyScalar(boxScale);
          box.max.multiplyScalar(boxScale);
        }
      } else {
        console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
        return;
      }
    } else {
      return;
    }
    const targets = primitiveDef.targets;
    if (targets !== void 0) {
      const maxDisplacement = new import_three2.Vector3();
      const vector = new import_three2.Vector3();
      for (let i2 = 0, il = targets.length; i2 < il; i2++) {
        const target = targets[i2];
        if (target.POSITION !== void 0) {
          const accessor = parser.json.accessors[target.POSITION];
          const min = accessor.min;
          const max2 = accessor.max;
          if (min !== void 0 && max2 !== void 0) {
            vector.setX(Math.max(Math.abs(min[0]), Math.abs(max2[0])));
            vector.setY(Math.max(Math.abs(min[1]), Math.abs(max2[1])));
            vector.setZ(Math.max(Math.abs(min[2]), Math.abs(max2[2])));
            if (accessor.normalized) {
              const boxScale = getNormalizedComponentScale(WEBGL_COMPONENT_TYPES[accessor.componentType]);
              vector.multiplyScalar(boxScale);
            }
            maxDisplacement.max(vector);
          } else {
            console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
          }
        }
      }
      box.expandByVector(maxDisplacement);
    }
    geometry.boundingBox = box;
    const sphere = new import_three2.Sphere();
    box.getCenter(sphere.center);
    sphere.radius = box.min.distanceTo(box.max) / 2;
    geometry.boundingSphere = sphere;
  }
  function addPrimitiveAttributes(geometry, primitiveDef, parser) {
    const attributes = primitiveDef.attributes;
    const pending = [];
    function assignAttributeAccessor(accessorIndex, attributeName) {
      return parser.getDependency("accessor", accessorIndex).then(function(accessor) {
        geometry.setAttribute(attributeName, accessor);
      });
    }
    for (const gltfAttributeName in attributes) {
      const threeAttributeName = ATTRIBUTES[gltfAttributeName] || gltfAttributeName.toLowerCase();
      if (threeAttributeName in geometry.attributes) continue;
      pending.push(assignAttributeAccessor(attributes[gltfAttributeName], threeAttributeName));
    }
    if (primitiveDef.indices !== void 0 && !geometry.index) {
      const accessor = parser.getDependency("accessor", primitiveDef.indices).then(function(accessor2) {
        geometry.setIndex(accessor2);
      });
      pending.push(accessor);
    }
    if (import_three2.ColorManagement.workingColorSpace !== import_three2.LinearSRGBColorSpace && "COLOR_0" in attributes) {
      console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${import_three2.ColorManagement.workingColorSpace}" not supported.`);
    }
    assignExtrasToUserData(geometry, primitiveDef);
    computeBounds(geometry, primitiveDef, parser);
    return Promise.all(pending).then(function() {
      return primitiveDef.targets !== void 0 ? addMorphTargets(geometry, primitiveDef.targets, parser) : geometry;
    });
  }

  // node_modules/three/examples/jsm/utils/SkeletonUtils.js
  var SkeletonUtils_exports = {};
  __export(SkeletonUtils_exports, {
    clone: () => clone,
    retarget: () => retarget,
    retargetClip: () => retargetClip
  });
  var import_three3 = __toESM(require_three_shim(), 1);
  function retarget(target, source, options = {}) {
    const pos = new import_three3.Vector3(), quat = new import_three3.Quaternion(), scale = new import_three3.Vector3(), bindBoneMatrix = new import_three3.Matrix4(), relativeMatrix = new import_three3.Matrix4(), globalMatrix = new import_three3.Matrix4();
    options.preserveMatrix = options.preserveMatrix !== void 0 ? options.preserveMatrix : true;
    options.preservePosition = options.preservePosition !== void 0 ? options.preservePosition : true;
    options.preserveHipPosition = options.preserveHipPosition !== void 0 ? options.preserveHipPosition : false;
    options.useTargetMatrix = options.useTargetMatrix !== void 0 ? options.useTargetMatrix : false;
    options.hip = options.hip !== void 0 ? options.hip : "hip";
    options.names = options.names || {};
    const sourceBones = source.isObject3D ? source.skeleton.bones : getBones(source), bones = target.isObject3D ? target.skeleton.bones : getBones(target);
    let bindBones, bone, name, boneTo, bonesPosition;
    if (target.isObject3D) {
      target.skeleton.pose();
    } else {
      options.useTargetMatrix = true;
      options.preserveMatrix = false;
    }
    if (options.preservePosition) {
      bonesPosition = [];
      for (let i2 = 0; i2 < bones.length; i2++) {
        bonesPosition.push(bones[i2].position.clone());
      }
    }
    if (options.preserveMatrix) {
      target.updateMatrixWorld();
      target.matrixWorld.identity();
      for (let i2 = 0; i2 < target.children.length; ++i2) {
        target.children[i2].updateMatrixWorld(true);
      }
    }
    if (options.offsets) {
      bindBones = [];
      for (let i2 = 0; i2 < bones.length; ++i2) {
        bone = bones[i2];
        name = options.names[bone.name] || bone.name;
        if (options.offsets[name]) {
          bone.matrix.multiply(options.offsets[name]);
          bone.matrix.decompose(bone.position, bone.quaternion, bone.scale);
          bone.updateMatrixWorld();
        }
        bindBones.push(bone.matrixWorld.clone());
      }
    }
    for (let i2 = 0; i2 < bones.length; ++i2) {
      bone = bones[i2];
      name = options.names[bone.name] || bone.name;
      boneTo = getBoneByName(name, sourceBones);
      globalMatrix.copy(bone.matrixWorld);
      if (boneTo) {
        boneTo.updateMatrixWorld();
        if (options.useTargetMatrix) {
          relativeMatrix.copy(boneTo.matrixWorld);
        } else {
          relativeMatrix.copy(target.matrixWorld).invert();
          relativeMatrix.multiply(boneTo.matrixWorld);
        }
        scale.setFromMatrixScale(relativeMatrix);
        relativeMatrix.scale(scale.set(1 / scale.x, 1 / scale.y, 1 / scale.z));
        globalMatrix.makeRotationFromQuaternion(quat.setFromRotationMatrix(relativeMatrix));
        if (target.isObject3D) {
          const boneIndex = bones.indexOf(bone), wBindMatrix = bindBones ? bindBones[boneIndex] : bindBoneMatrix.copy(target.skeleton.boneInverses[boneIndex]).invert();
          globalMatrix.multiply(wBindMatrix);
        }
        globalMatrix.copyPosition(relativeMatrix);
      }
      if (bone.parent && bone.parent.isBone) {
        bone.matrix.copy(bone.parent.matrixWorld).invert();
        bone.matrix.multiply(globalMatrix);
      } else {
        bone.matrix.copy(globalMatrix);
      }
      if (options.preserveHipPosition && name === options.hip) {
        bone.matrix.setPosition(pos.set(0, bone.position.y, 0));
      }
      bone.matrix.decompose(bone.position, bone.quaternion, bone.scale);
      bone.updateMatrixWorld();
    }
    if (options.preservePosition) {
      for (let i2 = 0; i2 < bones.length; ++i2) {
        bone = bones[i2];
        name = options.names[bone.name] || bone.name;
        if (name !== options.hip) {
          bone.position.copy(bonesPosition[i2]);
        }
      }
    }
    if (options.preserveMatrix) {
      target.updateMatrixWorld(true);
    }
  }
  function retargetClip(target, source, clip, options = {}) {
    options.useFirstFramePosition = options.useFirstFramePosition !== void 0 ? options.useFirstFramePosition : false;
    options.fps = options.fps !== void 0 ? options.fps : 30;
    options.names = options.names || [];
    if (!source.isObject3D) {
      source = getHelperFromSkeleton(source);
    }
    const numFrames = Math.round(clip.duration * (options.fps / 1e3) * 1e3), delta = 1 / options.fps, convertedTracks = [], mixer = new import_three3.AnimationMixer(source), bones = getBones(target.skeleton), boneDatas = [];
    let positionOffset, bone, boneTo, boneData, name;
    mixer.clipAction(clip).play();
    mixer.update(0);
    source.updateMatrixWorld();
    for (let i2 = 0; i2 < numFrames; ++i2) {
      const time = i2 * delta;
      retarget(target, source, options);
      for (let j = 0; j < bones.length; ++j) {
        name = options.names[bones[j].name] || bones[j].name;
        boneTo = getBoneByName(name, source.skeleton);
        if (boneTo) {
          bone = bones[j];
          boneData = boneDatas[j] = boneDatas[j] || { bone };
          if (options.hip === name) {
            if (!boneData.pos) {
              boneData.pos = {
                times: new Float32Array(numFrames),
                values: new Float32Array(numFrames * 3)
              };
            }
            if (options.useFirstFramePosition) {
              if (i2 === 0) {
                positionOffset = bone.position.clone();
              }
              bone.position.sub(positionOffset);
            }
            boneData.pos.times[i2] = time;
            bone.position.toArray(boneData.pos.values, i2 * 3);
          }
          if (!boneData.quat) {
            boneData.quat = {
              times: new Float32Array(numFrames),
              values: new Float32Array(numFrames * 4)
            };
          }
          boneData.quat.times[i2] = time;
          bone.quaternion.toArray(boneData.quat.values, i2 * 4);
        }
      }
      mixer.update(delta);
      source.updateMatrixWorld();
    }
    for (let i2 = 0; i2 < boneDatas.length; ++i2) {
      boneData = boneDatas[i2];
      if (boneData) {
        if (boneData.pos) {
          convertedTracks.push(new import_three3.VectorKeyframeTrack(
            ".bones[" + boneData.bone.name + "].position",
            boneData.pos.times,
            boneData.pos.values
          ));
        }
        convertedTracks.push(new import_three3.QuaternionKeyframeTrack(
          ".bones[" + boneData.bone.name + "].quaternion",
          boneData.quat.times,
          boneData.quat.values
        ));
      }
    }
    mixer.uncacheAction(clip);
    return new import_three3.AnimationClip(clip.name, -1, convertedTracks);
  }
  function clone(source) {
    const sourceLookup = /* @__PURE__ */ new Map();
    const cloneLookup = /* @__PURE__ */ new Map();
    const clone2 = source.clone();
    parallelTraverse(source, clone2, function(sourceNode, clonedNode) {
      sourceLookup.set(clonedNode, sourceNode);
      cloneLookup.set(sourceNode, clonedNode);
    });
    clone2.traverse(function(node) {
      if (!node.isSkinnedMesh) return;
      const clonedMesh = node;
      const sourceMesh = sourceLookup.get(node);
      const sourceBones = sourceMesh.skeleton.bones;
      clonedMesh.skeleton = sourceMesh.skeleton.clone();
      clonedMesh.bindMatrix.copy(sourceMesh.bindMatrix);
      clonedMesh.skeleton.bones = sourceBones.map(function(bone) {
        return cloneLookup.get(bone);
      });
      clonedMesh.bind(clonedMesh.skeleton, clonedMesh.bindMatrix);
    });
    return clone2;
  }
  function getBoneByName(name, skeleton) {
    for (let i2 = 0, bones = getBones(skeleton); i2 < bones.length; i2++) {
      if (name === bones[i2].name)
        return bones[i2];
    }
  }
  function getBones(skeleton) {
    return Array.isArray(skeleton) ? skeleton : skeleton.bones;
  }
  function getHelperFromSkeleton(skeleton) {
    const source = new import_three3.SkeletonHelper(skeleton.bones[0]);
    source.skeleton = skeleton;
    return source;
  }
  function parallelTraverse(a, b, callback) {
    callback(a, b);
    for (let i2 = 0; i2 < a.children.length; i2++) {
      parallelTraverse(a.children[i2], b.children[i2], callback);
    }
  }

  // node_modules/three/examples/jsm/loaders/BVHLoader.js
  var import_three4 = __toESM(require_three_shim(), 1);
  var BVHLoader = class extends import_three4.Loader {
    constructor(manager) {
      super(manager);
      this.animateBonePositions = true;
      this.animateBoneRotations = true;
    }
    load(url, onLoad, onProgress, onError) {
      const scope = this;
      const loader = new import_three4.FileLoader(scope.manager);
      loader.setPath(scope.path);
      loader.setRequestHeader(scope.requestHeader);
      loader.setWithCredentials(scope.withCredentials);
      loader.load(url, function(text) {
        try {
          onLoad(scope.parse(text));
        } catch (e) {
          if (onError) {
            onError(e);
          } else {
            console.error(e);
          }
          scope.manager.itemError(url);
        }
      }, onProgress, onError);
    }
    parse(text) {
      function readBvh(lines2) {
        if (nextLine(lines2) !== "HIERARCHY") {
          console.error("THREE.BVHLoader: HIERARCHY expected.");
        }
        const list = [];
        const root = readNode(lines2, nextLine(lines2), list);
        if (nextLine(lines2) !== "MOTION") {
          console.error("THREE.BVHLoader: MOTION expected.");
        }
        let tokens = nextLine(lines2).split(/[\s]+/);
        const numFrames = parseInt(tokens[1]);
        if (isNaN(numFrames)) {
          console.error("THREE.BVHLoader: Failed to read number of frames.");
        }
        tokens = nextLine(lines2).split(/[\s]+/);
        const frameTime = parseFloat(tokens[2]);
        if (isNaN(frameTime)) {
          console.error("THREE.BVHLoader: Failed to read frame time.");
        }
        for (let i2 = 0; i2 < numFrames; i2++) {
          tokens = nextLine(lines2).split(/[\s]+/);
          readFrameData(tokens, i2 * frameTime, root);
        }
        return list;
      }
      function readFrameData(data, frameTime, bone) {
        if (bone.type === "ENDSITE") return;
        const keyframe = {
          time: frameTime,
          position: new import_three4.Vector3(),
          rotation: new import_three4.Quaternion()
        };
        bone.frames.push(keyframe);
        const quat = new import_three4.Quaternion();
        const vx = new import_three4.Vector3(1, 0, 0);
        const vy = new import_three4.Vector3(0, 1, 0);
        const vz = new import_three4.Vector3(0, 0, 1);
        for (let i2 = 0; i2 < bone.channels.length; i2++) {
          switch (bone.channels[i2]) {
            case "Xposition":
              keyframe.position.x = parseFloat(data.shift().trim());
              break;
            case "Yposition":
              keyframe.position.y = parseFloat(data.shift().trim());
              break;
            case "Zposition":
              keyframe.position.z = parseFloat(data.shift().trim());
              break;
            case "Xrotation":
              quat.setFromAxisAngle(vx, parseFloat(data.shift().trim()) * Math.PI / 180);
              keyframe.rotation.multiply(quat);
              break;
            case "Yrotation":
              quat.setFromAxisAngle(vy, parseFloat(data.shift().trim()) * Math.PI / 180);
              keyframe.rotation.multiply(quat);
              break;
            case "Zrotation":
              quat.setFromAxisAngle(vz, parseFloat(data.shift().trim()) * Math.PI / 180);
              keyframe.rotation.multiply(quat);
              break;
            default:
              console.warn("THREE.BVHLoader: Invalid channel type.");
          }
        }
        for (let i2 = 0; i2 < bone.children.length; i2++) {
          readFrameData(data, frameTime, bone.children[i2]);
        }
      }
      function readNode(lines2, firstline, list) {
        const node = { name: "", type: "", frames: [] };
        list.push(node);
        let tokens = firstline.split(/[\s]+/);
        if (tokens[0].toUpperCase() === "END" && tokens[1].toUpperCase() === "SITE") {
          node.type = "ENDSITE";
          node.name = "ENDSITE";
        } else {
          node.name = tokens[1];
          node.type = tokens[0].toUpperCase();
        }
        if (nextLine(lines2) !== "{") {
          console.error("THREE.BVHLoader: Expected opening { after type & name");
        }
        tokens = nextLine(lines2).split(/[\s]+/);
        if (tokens[0] !== "OFFSET") {
          console.error("THREE.BVHLoader: Expected OFFSET but got: " + tokens[0]);
        }
        if (tokens.length !== 4) {
          console.error("THREE.BVHLoader: Invalid number of values for OFFSET.");
        }
        const offset = new import_three4.Vector3(
          parseFloat(tokens[1]),
          parseFloat(tokens[2]),
          parseFloat(tokens[3])
        );
        if (isNaN(offset.x) || isNaN(offset.y) || isNaN(offset.z)) {
          console.error("THREE.BVHLoader: Invalid values of OFFSET.");
        }
        node.offset = offset;
        if (node.type !== "ENDSITE") {
          tokens = nextLine(lines2).split(/[\s]+/);
          if (tokens[0] !== "CHANNELS") {
            console.error("THREE.BVHLoader: Expected CHANNELS definition.");
          }
          const numChannels = parseInt(tokens[1]);
          node.channels = tokens.splice(2, numChannels);
          node.children = [];
        }
        while (true) {
          const line = nextLine(lines2);
          if (line === "}") {
            return node;
          } else {
            node.children.push(readNode(lines2, line, list));
          }
        }
      }
      function toTHREEBone(source, list) {
        const bone = new import_three4.Bone();
        list.push(bone);
        bone.position.add(source.offset);
        bone.name = source.name;
        if (source.type !== "ENDSITE") {
          for (let i2 = 0; i2 < source.children.length; i2++) {
            bone.add(toTHREEBone(source.children[i2], list));
          }
        }
        return bone;
      }
      function toTHREEAnimation(bones2) {
        const tracks = [];
        for (let i2 = 0; i2 < bones2.length; i2++) {
          const bone = bones2[i2];
          if (bone.type === "ENDSITE")
            continue;
          const times = [];
          const positions = [];
          const rotations = [];
          for (let j = 0; j < bone.frames.length; j++) {
            const frame = bone.frames[j];
            times.push(frame.time);
            positions.push(frame.position.x + bone.offset.x);
            positions.push(frame.position.y + bone.offset.y);
            positions.push(frame.position.z + bone.offset.z);
            rotations.push(frame.rotation.x);
            rotations.push(frame.rotation.y);
            rotations.push(frame.rotation.z);
            rotations.push(frame.rotation.w);
          }
          if (scope.animateBonePositions) {
            tracks.push(new import_three4.VectorKeyframeTrack(bone.name + ".position", times, positions));
          }
          if (scope.animateBoneRotations) {
            tracks.push(new import_three4.QuaternionKeyframeTrack(bone.name + ".quaternion", times, rotations));
          }
        }
        return new import_three4.AnimationClip("animation", -1, tracks);
      }
      function nextLine(lines2) {
        let line;
        while ((line = lines2.shift().trim()).length === 0) {
        }
        return line;
      }
      const scope = this;
      const lines = text.split(/[\r\n]+/g);
      const bones = readBvh(lines);
      const threeBones = [];
      toTHREEBone(bones[0], threeBones);
      const threeClip = toTHREEAnimation(bones);
      return {
        skeleton: new import_three4.Skeleton(threeBones),
        clip: threeClip
      };
    }
  };

  // node_modules/three/examples/jsm/loaders/FBXLoader.js
  var import_three7 = __toESM(require_three_shim(), 1);

  // node_modules/three/examples/jsm/libs/fflate.module.js
  var durl = function(c) {
    return URL.createObjectURL(new Blob([c], { type: "text/javascript" }));
  };
  var cwk = function(u) {
    return new Worker(u);
  };
  try {
    URL.revokeObjectURL(durl(""));
  } catch (e) {
    durl = function(c) {
      return "data:application/javascript;charset=UTF-8," + encodeURI(c);
    };
    cwk = function(u) {
      return new Worker(u, { type: "module" });
    };
  }
  var u8 = Uint8Array;
  var u16 = Uint16Array;
  var u32 = Uint32Array;
  var fleb = new u8([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    3,
    3,
    3,
    3,
    4,
    4,
    4,
    4,
    5,
    5,
    5,
    5,
    0,
    /* unused */
    0,
    0,
    /* impossible */
    0
  ]);
  var fdeb = new u8([
    0,
    0,
    0,
    0,
    1,
    1,
    2,
    2,
    3,
    3,
    4,
    4,
    5,
    5,
    6,
    6,
    7,
    7,
    8,
    8,
    9,
    9,
    10,
    10,
    11,
    11,
    12,
    12,
    13,
    13,
    /* unused */
    0,
    0
  ]);
  var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var freb = function(eb, start) {
    var b = new u16(31);
    for (var i2 = 0; i2 < 31; ++i2) {
      b[i2] = start += 1 << eb[i2 - 1];
    }
    var r = new u32(b[30]);
    for (var i2 = 1; i2 < 30; ++i2) {
      for (var j = b[i2]; j < b[i2 + 1]; ++j) {
        r[j] = j - b[i2] << 5 | i2;
      }
    }
    return [b, r];
  };
  var _a = freb(fleb, 2);
  var fl = _a[0];
  var revfl = _a[1];
  fl[28] = 258, revfl[258] = 28;
  var _b = freb(fdeb, 0);
  var fd = _b[0];
  var revfd = _b[1];
  var rev = new u16(32768);
  for (i = 0; i < 32768; ++i) {
    x = (i & 43690) >>> 1 | (i & 21845) << 1;
    x = (x & 52428) >>> 2 | (x & 13107) << 2;
    x = (x & 61680) >>> 4 | (x & 3855) << 4;
    rev[i] = ((x & 65280) >>> 8 | (x & 255) << 8) >>> 1;
  }
  var x;
  var i;
  var hMap = (function(cd, mb, r) {
    var s = cd.length;
    var i2 = 0;
    var l = new u16(mb);
    for (; i2 < s; ++i2)
      ++l[cd[i2] - 1];
    var le = new u16(mb);
    for (i2 = 0; i2 < mb; ++i2) {
      le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
    }
    var co;
    if (r) {
      co = new u16(1 << mb);
      var rvb = 15 - mb;
      for (i2 = 0; i2 < s; ++i2) {
        if (cd[i2]) {
          var sv = i2 << 4 | cd[i2];
          var r_1 = mb - cd[i2];
          var v = le[cd[i2] - 1]++ << r_1;
          for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
            co[rev[v] >>> rvb] = sv;
          }
        }
      }
    } else {
      co = new u16(s);
      for (i2 = 0; i2 < s; ++i2) {
        if (cd[i2]) {
          co[i2] = rev[le[cd[i2] - 1]++] >>> 15 - cd[i2];
        }
      }
    }
    return co;
  });
  var flt = new u8(288);
  for (i = 0; i < 144; ++i)
    flt[i] = 8;
  var i;
  for (i = 144; i < 256; ++i)
    flt[i] = 9;
  var i;
  for (i = 256; i < 280; ++i)
    flt[i] = 7;
  var i;
  for (i = 280; i < 288; ++i)
    flt[i] = 8;
  var i;
  var fdt = new u8(32);
  for (i = 0; i < 32; ++i)
    fdt[i] = 5;
  var i;
  var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
  var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
  var max = function(a) {
    var m = a[0];
    for (var i2 = 1; i2 < a.length; ++i2) {
      if (a[i2] > m)
        m = a[i2];
    }
    return m;
  };
  var bits = function(d, p, m) {
    var o = p / 8 | 0;
    return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
  };
  var bits16 = function(d, p) {
    var o = p / 8 | 0;
    return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
  };
  var shft = function(p) {
    return (p / 8 | 0) + (p & 7 && 1);
  };
  var slc = function(v, s, e) {
    if (s == null || s < 0)
      s = 0;
    if (e == null || e > v.length)
      e = v.length;
    var n = new (v instanceof u16 ? u16 : v instanceof u32 ? u32 : u8)(e - s);
    n.set(v.subarray(s, e));
    return n;
  };
  var inflt = function(dat, buf, st) {
    var sl = dat.length;
    if (!sl || st && !st.l && sl < 5)
      return buf || new u8(0);
    var noBuf = !buf || st;
    var noSt = !st || st.i;
    if (!st)
      st = {};
    if (!buf)
      buf = new u8(sl * 3);
    var cbuf = function(l2) {
      var bl = buf.length;
      if (l2 > bl) {
        var nbuf = new u8(Math.max(bl * 2, l2));
        nbuf.set(buf);
        buf = nbuf;
      }
    };
    var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
    var tbts = sl * 8;
    do {
      if (!lm) {
        st.f = final = bits(dat, pos, 1);
        var type = bits(dat, pos + 1, 3);
        pos += 3;
        if (!type) {
          var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
          if (t > sl) {
            if (noSt)
              throw "unexpected EOF";
            break;
          }
          if (noBuf)
            cbuf(bt + l);
          buf.set(dat.subarray(s, t), bt);
          st.b = bt += l, st.p = pos = t * 8;
          continue;
        } else if (type == 1)
          lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
        else if (type == 2) {
          var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
          var tl = hLit + bits(dat, pos + 5, 31) + 1;
          pos += 14;
          var ldt = new u8(tl);
          var clt = new u8(19);
          for (var i2 = 0; i2 < hcLen; ++i2) {
            clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
          }
          pos += hcLen * 3;
          var clb = max(clt), clbmsk = (1 << clb) - 1;
          var clm = hMap(clt, clb, 1);
          for (var i2 = 0; i2 < tl; ) {
            var r = clm[bits(dat, pos, clbmsk)];
            pos += r & 15;
            var s = r >>> 4;
            if (s < 16) {
              ldt[i2++] = s;
            } else {
              var c = 0, n = 0;
              if (s == 16)
                n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
              else if (s == 17)
                n = 3 + bits(dat, pos, 7), pos += 3;
              else if (s == 18)
                n = 11 + bits(dat, pos, 127), pos += 7;
              while (n--)
                ldt[i2++] = c;
            }
          }
          var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
          lbt = max(lt);
          dbt = max(dt);
          lm = hMap(lt, lbt, 1);
          dm = hMap(dt, dbt, 1);
        } else
          throw "invalid block type";
        if (pos > tbts) {
          if (noSt)
            throw "unexpected EOF";
          break;
        }
      }
      if (noBuf)
        cbuf(bt + 131072);
      var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
      var lpos = pos;
      for (; ; lpos = pos) {
        var c = lm[bits16(dat, pos) & lms], sym = c >>> 4;
        pos += c & 15;
        if (pos > tbts) {
          if (noSt)
            throw "unexpected EOF";
          break;
        }
        if (!c)
          throw "invalid length/literal";
        if (sym < 256)
          buf[bt++] = sym;
        else if (sym == 256) {
          lpos = pos, lm = null;
          break;
        } else {
          var add = sym - 254;
          if (sym > 264) {
            var i2 = sym - 257, b = fleb[i2];
            add = bits(dat, pos, (1 << b) - 1) + fl[i2];
            pos += b;
          }
          var d = dm[bits16(dat, pos) & dms], dsym = d >>> 4;
          if (!d)
            throw "invalid distance";
          pos += d & 15;
          var dt = fd[dsym];
          if (dsym > 3) {
            var b = fdeb[dsym];
            dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
          }
          if (pos > tbts) {
            if (noSt)
              throw "unexpected EOF";
            break;
          }
          if (noBuf)
            cbuf(bt + 131072);
          var end = bt + add;
          for (; bt < end; bt += 4) {
            buf[bt] = buf[bt - dt];
            buf[bt + 1] = buf[bt + 1 - dt];
            buf[bt + 2] = buf[bt + 2 - dt];
            buf[bt + 3] = buf[bt + 3 - dt];
          }
          bt = end;
        }
      }
      st.l = lm, st.p = lpos, st.b = bt;
      if (lm)
        final = 1, st.m = lbt, st.d = dm, st.n = dbt;
    } while (!final);
    return bt == buf.length ? buf : slc(buf, 0, bt);
  };
  var et = /* @__PURE__ */ new u8(0);
  var zlv = function(d) {
    if ((d[0] & 15) != 8 || d[0] >>> 4 > 7 || (d[0] << 8 | d[1]) % 31)
      throw "invalid zlib data";
    if (d[1] & 32)
      throw "invalid zlib data: preset dictionaries not supported";
  };
  function unzlibSync(data, out) {
    return inflt((zlv(data), data.subarray(2, -4)), out);
  }
  var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
  var tds = 0;
  try {
    td.decode(et, { stream: true });
    tds = 1;
  } catch (e) {
  }

  // node_modules/three/examples/jsm/curves/NURBSCurve.js
  var import_three6 = __toESM(require_three_shim(), 1);

  // node_modules/three/examples/jsm/curves/NURBSUtils.js
  var import_three5 = __toESM(require_three_shim(), 1);
  function findSpan(p, u, U) {
    const n = U.length - p - 1;
    if (u >= U[n]) {
      return n - 1;
    }
    if (u <= U[p]) {
      return p;
    }
    let low = p;
    let high = n;
    let mid = Math.floor((low + high) / 2);
    while (u < U[mid] || u >= U[mid + 1]) {
      if (u < U[mid]) {
        high = mid;
      } else {
        low = mid;
      }
      mid = Math.floor((low + high) / 2);
    }
    return mid;
  }
  function calcBasisFunctions(span, u, p, U) {
    const N = [];
    const left = [];
    const right = [];
    N[0] = 1;
    for (let j = 1; j <= p; ++j) {
      left[j] = u - U[span + 1 - j];
      right[j] = U[span + j] - u;
      let saved = 0;
      for (let r = 0; r < j; ++r) {
        const rv = right[r + 1];
        const lv = left[j - r];
        const temp = N[r] / (rv + lv);
        N[r] = saved + rv * temp;
        saved = lv * temp;
      }
      N[j] = saved;
    }
    return N;
  }
  function calcBSplinePoint(p, U, P, u) {
    const span = findSpan(p, u, U);
    const N = calcBasisFunctions(span, u, p, U);
    const C = new import_three5.Vector4(0, 0, 0, 0);
    for (let j = 0; j <= p; ++j) {
      const point = P[span - p + j];
      const Nj = N[j];
      const wNj = point.w * Nj;
      C.x += point.x * wNj;
      C.y += point.y * wNj;
      C.z += point.z * wNj;
      C.w += point.w * Nj;
    }
    return C;
  }
  function calcBasisFunctionDerivatives(span, u, p, n, U) {
    const zeroArr = [];
    for (let i2 = 0; i2 <= p; ++i2)
      zeroArr[i2] = 0;
    const ders = [];
    for (let i2 = 0; i2 <= n; ++i2)
      ders[i2] = zeroArr.slice(0);
    const ndu = [];
    for (let i2 = 0; i2 <= p; ++i2)
      ndu[i2] = zeroArr.slice(0);
    ndu[0][0] = 1;
    const left = zeroArr.slice(0);
    const right = zeroArr.slice(0);
    for (let j = 1; j <= p; ++j) {
      left[j] = u - U[span + 1 - j];
      right[j] = U[span + j] - u;
      let saved = 0;
      for (let r2 = 0; r2 < j; ++r2) {
        const rv = right[r2 + 1];
        const lv = left[j - r2];
        ndu[j][r2] = rv + lv;
        const temp = ndu[r2][j - 1] / ndu[j][r2];
        ndu[r2][j] = saved + rv * temp;
        saved = lv * temp;
      }
      ndu[j][j] = saved;
    }
    for (let j = 0; j <= p; ++j) {
      ders[0][j] = ndu[j][p];
    }
    for (let r2 = 0; r2 <= p; ++r2) {
      let s1 = 0;
      let s2 = 1;
      const a = [];
      for (let i2 = 0; i2 <= p; ++i2) {
        a[i2] = zeroArr.slice(0);
      }
      a[0][0] = 1;
      for (let k = 1; k <= n; ++k) {
        let d = 0;
        const rk = r2 - k;
        const pk = p - k;
        if (r2 >= k) {
          a[s2][0] = a[s1][0] / ndu[pk + 1][rk];
          d = a[s2][0] * ndu[rk][pk];
        }
        const j1 = rk >= -1 ? 1 : -rk;
        const j2 = r2 - 1 <= pk ? k - 1 : p - r2;
        for (let j3 = j1; j3 <= j2; ++j3) {
          a[s2][j3] = (a[s1][j3] - a[s1][j3 - 1]) / ndu[pk + 1][rk + j3];
          d += a[s2][j3] * ndu[rk + j3][pk];
        }
        if (r2 <= pk) {
          a[s2][k] = -a[s1][k - 1] / ndu[pk + 1][r2];
          d += a[s2][k] * ndu[r2][pk];
        }
        ders[k][r2] = d;
        const j = s1;
        s1 = s2;
        s2 = j;
      }
    }
    let r = p;
    for (let k = 1; k <= n; ++k) {
      for (let j = 0; j <= p; ++j) {
        ders[k][j] *= r;
      }
      r *= p - k;
    }
    return ders;
  }
  function calcBSplineDerivatives(p, U, P, u, nd) {
    const du = nd < p ? nd : p;
    const CK = [];
    const span = findSpan(p, u, U);
    const nders = calcBasisFunctionDerivatives(span, u, p, du, U);
    const Pw = [];
    for (let i2 = 0; i2 < P.length; ++i2) {
      const point = P[i2].clone();
      const w = point.w;
      point.x *= w;
      point.y *= w;
      point.z *= w;
      Pw[i2] = point;
    }
    for (let k = 0; k <= du; ++k) {
      const point = Pw[span - p].clone().multiplyScalar(nders[k][0]);
      for (let j = 1; j <= p; ++j) {
        point.add(Pw[span - p + j].clone().multiplyScalar(nders[k][j]));
      }
      CK[k] = point;
    }
    for (let k = du + 1; k <= nd + 1; ++k) {
      CK[k] = new import_three5.Vector4(0, 0, 0);
    }
    return CK;
  }
  function calcKoverI(k, i2) {
    let nom = 1;
    for (let j = 2; j <= k; ++j) {
      nom *= j;
    }
    let denom = 1;
    for (let j = 2; j <= i2; ++j) {
      denom *= j;
    }
    for (let j = 2; j <= k - i2; ++j) {
      denom *= j;
    }
    return nom / denom;
  }
  function calcRationalCurveDerivatives(Pders) {
    const nd = Pders.length;
    const Aders = [];
    const wders = [];
    for (let i2 = 0; i2 < nd; ++i2) {
      const point = Pders[i2];
      Aders[i2] = new import_three5.Vector3(point.x, point.y, point.z);
      wders[i2] = point.w;
    }
    const CK = [];
    for (let k = 0; k < nd; ++k) {
      const v = Aders[k].clone();
      for (let i2 = 1; i2 <= k; ++i2) {
        v.sub(CK[k - i2].clone().multiplyScalar(calcKoverI(k, i2) * wders[i2]));
      }
      CK[k] = v.divideScalar(wders[0]);
    }
    return CK;
  }
  function calcNURBSDerivatives(p, U, P, u, nd) {
    const Pders = calcBSplineDerivatives(p, U, P, u, nd);
    return calcRationalCurveDerivatives(Pders);
  }

  // node_modules/three/examples/jsm/curves/NURBSCurve.js
  var NURBSCurve = class extends import_three6.Curve {
    constructor(degree, knots, controlPoints, startKnot, endKnot) {
      super();
      this.degree = degree;
      this.knots = knots;
      this.controlPoints = [];
      this.startKnot = startKnot || 0;
      this.endKnot = endKnot || this.knots.length - 1;
      for (let i2 = 0; i2 < controlPoints.length; ++i2) {
        const point = controlPoints[i2];
        this.controlPoints[i2] = new import_three6.Vector4(point.x, point.y, point.z, point.w);
      }
    }
    getPoint(t, optionalTarget = new import_three6.Vector3()) {
      const point = optionalTarget;
      const u = this.knots[this.startKnot] + t * (this.knots[this.endKnot] - this.knots[this.startKnot]);
      const hpoint = calcBSplinePoint(this.degree, this.knots, this.controlPoints, u);
      if (hpoint.w !== 1) {
        hpoint.divideScalar(hpoint.w);
      }
      return point.set(hpoint.x, hpoint.y, hpoint.z);
    }
    getTangent(t, optionalTarget = new import_three6.Vector3()) {
      const tangent = optionalTarget;
      const u = this.knots[0] + t * (this.knots[this.knots.length - 1] - this.knots[0]);
      const ders = calcNURBSDerivatives(this.degree, this.knots, this.controlPoints, u, 1);
      tangent.copy(ders[1]).normalize();
      return tangent;
    }
  };

  // node_modules/three/examples/jsm/loaders/FBXLoader.js
  var fbxTree;
  var connections;
  var sceneGraph;
  var FBXLoader = class extends import_three7.Loader {
    constructor(manager) {
      super(manager);
    }
    load(url, onLoad, onProgress, onError) {
      const scope = this;
      const path = scope.path === "" ? import_three7.LoaderUtils.extractUrlBase(url) : scope.path;
      const loader = new import_three7.FileLoader(this.manager);
      loader.setPath(scope.path);
      loader.setResponseType("arraybuffer");
      loader.setRequestHeader(scope.requestHeader);
      loader.setWithCredentials(scope.withCredentials);
      loader.load(url, function(buffer) {
        try {
          onLoad(scope.parse(buffer, path));
        } catch (e) {
          if (onError) {
            onError(e);
          } else {
            console.error(e);
          }
          scope.manager.itemError(url);
        }
      }, onProgress, onError);
    }
    parse(FBXBuffer, path) {
      if (isFbxFormatBinary(FBXBuffer)) {
        fbxTree = new BinaryParser().parse(FBXBuffer);
      } else {
        const FBXText = convertArrayBufferToString(FBXBuffer);
        if (!isFbxFormatASCII(FBXText)) {
          throw new Error("THREE.FBXLoader: Unknown format.");
        }
        if (getFbxVersion(FBXText) < 7e3) {
          throw new Error("THREE.FBXLoader: FBX version not supported, FileVersion: " + getFbxVersion(FBXText));
        }
        fbxTree = new TextParser().parse(FBXText);
      }
      const textureLoader = new import_three7.TextureLoader(this.manager).setPath(this.resourcePath || path).setCrossOrigin(this.crossOrigin);
      return new FBXTreeParser(textureLoader, this.manager).parse(fbxTree);
    }
  };
  var FBXTreeParser = class {
    constructor(textureLoader, manager) {
      this.textureLoader = textureLoader;
      this.manager = manager;
    }
    parse() {
      connections = this.parseConnections();
      const images = this.parseImages();
      const textures = this.parseTextures(images);
      const materials = this.parseMaterials(textures);
      const deformers = this.parseDeformers();
      const geometryMap = new GeometryParser().parse(deformers);
      this.parseScene(deformers, geometryMap, materials);
      return sceneGraph;
    }
    // Parses FBXTree.Connections which holds parent-child connections between objects (e.g. material -> texture, model->geometry )
    // and details the connection type
    parseConnections() {
      const connectionMap = /* @__PURE__ */ new Map();
      if ("Connections" in fbxTree) {
        const rawConnections = fbxTree.Connections.connections;
        rawConnections.forEach(function(rawConnection) {
          const fromID = rawConnection[0];
          const toID = rawConnection[1];
          const relationship = rawConnection[2];
          if (!connectionMap.has(fromID)) {
            connectionMap.set(fromID, {
              parents: [],
              children: []
            });
          }
          const parentRelationship = { ID: toID, relationship };
          connectionMap.get(fromID).parents.push(parentRelationship);
          if (!connectionMap.has(toID)) {
            connectionMap.set(toID, {
              parents: [],
              children: []
            });
          }
          const childRelationship = { ID: fromID, relationship };
          connectionMap.get(toID).children.push(childRelationship);
        });
      }
      return connectionMap;
    }
    // Parse FBXTree.Objects.Video for embedded image data
    // These images are connected to textures in FBXTree.Objects.Textures
    // via FBXTree.Connections.
    parseImages() {
      const images = {};
      const blobs = {};
      if ("Video" in fbxTree.Objects) {
        const videoNodes = fbxTree.Objects.Video;
        for (const nodeID in videoNodes) {
          const videoNode = videoNodes[nodeID];
          const id = parseInt(nodeID);
          images[id] = videoNode.RelativeFilename || videoNode.Filename;
          if ("Content" in videoNode) {
            const arrayBufferContent = videoNode.Content instanceof ArrayBuffer && videoNode.Content.byteLength > 0;
            const base64Content = typeof videoNode.Content === "string" && videoNode.Content !== "";
            if (arrayBufferContent || base64Content) {
              const image = this.parseImage(videoNodes[nodeID]);
              blobs[videoNode.RelativeFilename || videoNode.Filename] = image;
            }
          }
        }
      }
      for (const id in images) {
        const filename = images[id];
        if (blobs[filename] !== void 0) images[id] = blobs[filename];
        else images[id] = images[id].split("\\").pop();
      }
      return images;
    }
    // Parse embedded image data in FBXTree.Video.Content
    parseImage(videoNode) {
      const content = videoNode.Content;
      const fileName = videoNode.RelativeFilename || videoNode.Filename;
      const extension = fileName.slice(fileName.lastIndexOf(".") + 1).toLowerCase();
      let type;
      switch (extension) {
        case "bmp":
          type = "image/bmp";
          break;
        case "jpg":
        case "jpeg":
          type = "image/jpeg";
          break;
        case "png":
          type = "image/png";
          break;
        case "tif":
          type = "image/tiff";
          break;
        case "tga":
          if (this.manager.getHandler(".tga") === null) {
            console.warn("FBXLoader: TGA loader not found, skipping ", fileName);
          }
          type = "image/tga";
          break;
        default:
          console.warn('FBXLoader: Image type "' + extension + '" is not supported.');
          return;
      }
      if (typeof content === "string") {
        return "data:" + type + ";base64," + content;
      } else {
        const array = new Uint8Array(content);
        return window.URL.createObjectURL(new Blob([array], { type }));
      }
    }
    // Parse nodes in FBXTree.Objects.Texture
    // These contain details such as UV scaling, cropping, rotation etc and are connected
    // to images in FBXTree.Objects.Video
    parseTextures(images) {
      const textureMap = /* @__PURE__ */ new Map();
      if ("Texture" in fbxTree.Objects) {
        const textureNodes = fbxTree.Objects.Texture;
        for (const nodeID in textureNodes) {
          const texture = this.parseTexture(textureNodes[nodeID], images);
          textureMap.set(parseInt(nodeID), texture);
        }
      }
      return textureMap;
    }
    // Parse individual node in FBXTree.Objects.Texture
    parseTexture(textureNode, images) {
      const texture = this.loadTexture(textureNode, images);
      texture.ID = textureNode.id;
      texture.name = textureNode.attrName;
      const wrapModeU = textureNode.WrapModeU;
      const wrapModeV = textureNode.WrapModeV;
      const valueU = wrapModeU !== void 0 ? wrapModeU.value : 0;
      const valueV = wrapModeV !== void 0 ? wrapModeV.value : 0;
      texture.wrapS = valueU === 0 ? import_three7.RepeatWrapping : import_three7.ClampToEdgeWrapping;
      texture.wrapT = valueV === 0 ? import_three7.RepeatWrapping : import_three7.ClampToEdgeWrapping;
      if ("Scaling" in textureNode) {
        const values = textureNode.Scaling.value;
        texture.repeat.x = values[0];
        texture.repeat.y = values[1];
      }
      if ("Translation" in textureNode) {
        const values = textureNode.Translation.value;
        texture.offset.x = values[0];
        texture.offset.y = values[1];
      }
      return texture;
    }
    // load a texture specified as a blob or data URI, or via an external URL using TextureLoader
    loadTexture(textureNode, images) {
      let fileName;
      const currentPath = this.textureLoader.path;
      const children = connections.get(textureNode.id).children;
      if (children !== void 0 && children.length > 0 && images[children[0].ID] !== void 0) {
        fileName = images[children[0].ID];
        if (fileName.indexOf("blob:") === 0 || fileName.indexOf("data:") === 0) {
          this.textureLoader.setPath(void 0);
        }
      }
      let texture;
      const extension = textureNode.FileName.slice(-3).toLowerCase();
      if (extension === "tga") {
        const loader = this.manager.getHandler(".tga");
        if (loader === null) {
          console.warn("FBXLoader: TGA loader not found, creating placeholder texture for", textureNode.RelativeFilename);
          texture = new import_three7.Texture();
        } else {
          loader.setPath(this.textureLoader.path);
          texture = loader.load(fileName);
        }
      } else if (extension === "dds") {
        const loader = this.manager.getHandler(".dds");
        if (loader === null) {
          console.warn("FBXLoader: DDS loader not found, creating placeholder texture for", textureNode.RelativeFilename);
          texture = new import_three7.Texture();
        } else {
          loader.setPath(this.textureLoader.path);
          texture = loader.load(fileName);
        }
      } else if (extension === "psd") {
        console.warn("FBXLoader: PSD textures are not supported, creating placeholder texture for", textureNode.RelativeFilename);
        texture = new import_three7.Texture();
      } else {
        texture = this.textureLoader.load(fileName);
      }
      this.textureLoader.setPath(currentPath);
      return texture;
    }
    // Parse nodes in FBXTree.Objects.Material
    parseMaterials(textureMap) {
      const materialMap = /* @__PURE__ */ new Map();
      if ("Material" in fbxTree.Objects) {
        const materialNodes = fbxTree.Objects.Material;
        for (const nodeID in materialNodes) {
          const material = this.parseMaterial(materialNodes[nodeID], textureMap);
          if (material !== null) materialMap.set(parseInt(nodeID), material);
        }
      }
      return materialMap;
    }
    // Parse single node in FBXTree.Objects.Material
    // Materials are connected to texture maps in FBXTree.Objects.Textures
    // FBX format currently only supports Lambert and Phong shading models
    parseMaterial(materialNode, textureMap) {
      const ID = materialNode.id;
      const name = materialNode.attrName;
      let type = materialNode.ShadingModel;
      if (typeof type === "object") {
        type = type.value;
      }
      if (!connections.has(ID)) return null;
      const parameters = this.parseParameters(materialNode, textureMap, ID);
      let material;
      switch (type.toLowerCase()) {
        case "phong":
          material = new import_three7.MeshPhongMaterial();
          break;
        case "lambert":
          material = new import_three7.MeshLambertMaterial();
          break;
        default:
          console.warn('THREE.FBXLoader: unknown material type "%s". Defaulting to MeshPhongMaterial.', type);
          material = new import_three7.MeshPhongMaterial();
          break;
      }
      material.setValues(parameters);
      material.name = name;
      return material;
    }
    // Parse FBX material and return parameters suitable for a three.js material
    // Also parse the texture map and return any textures associated with the material
    parseParameters(materialNode, textureMap, ID) {
      const parameters = {};
      if (materialNode.BumpFactor) {
        parameters.bumpScale = materialNode.BumpFactor.value;
      }
      if (materialNode.Diffuse) {
        parameters.color = new import_three7.Color().fromArray(materialNode.Diffuse.value).convertSRGBToLinear();
      } else if (materialNode.DiffuseColor && (materialNode.DiffuseColor.type === "Color" || materialNode.DiffuseColor.type === "ColorRGB")) {
        parameters.color = new import_three7.Color().fromArray(materialNode.DiffuseColor.value).convertSRGBToLinear();
      }
      if (materialNode.DisplacementFactor) {
        parameters.displacementScale = materialNode.DisplacementFactor.value;
      }
      if (materialNode.Emissive) {
        parameters.emissive = new import_three7.Color().fromArray(materialNode.Emissive.value).convertSRGBToLinear();
      } else if (materialNode.EmissiveColor && (materialNode.EmissiveColor.type === "Color" || materialNode.EmissiveColor.type === "ColorRGB")) {
        parameters.emissive = new import_three7.Color().fromArray(materialNode.EmissiveColor.value).convertSRGBToLinear();
      }
      if (materialNode.EmissiveFactor) {
        parameters.emissiveIntensity = parseFloat(materialNode.EmissiveFactor.value);
      }
      if (materialNode.Opacity) {
        parameters.opacity = parseFloat(materialNode.Opacity.value);
      }
      if (parameters.opacity < 1) {
        parameters.transparent = true;
      }
      if (materialNode.ReflectionFactor) {
        parameters.reflectivity = materialNode.ReflectionFactor.value;
      }
      if (materialNode.Shininess) {
        parameters.shininess = materialNode.Shininess.value;
      }
      if (materialNode.Specular) {
        parameters.specular = new import_three7.Color().fromArray(materialNode.Specular.value).convertSRGBToLinear();
      } else if (materialNode.SpecularColor && materialNode.SpecularColor.type === "Color") {
        parameters.specular = new import_three7.Color().fromArray(materialNode.SpecularColor.value).convertSRGBToLinear();
      }
      const scope = this;
      connections.get(ID).children.forEach(function(child) {
        const type = child.relationship;
        switch (type) {
          case "Bump":
            parameters.bumpMap = scope.getTexture(textureMap, child.ID);
            break;
          case "Maya|TEX_ao_map":
            parameters.aoMap = scope.getTexture(textureMap, child.ID);
            break;
          case "DiffuseColor":
          case "Maya|TEX_color_map":
            parameters.map = scope.getTexture(textureMap, child.ID);
            if (parameters.map !== void 0) {
              parameters.map.colorSpace = import_three7.SRGBColorSpace;
            }
            break;
          case "DisplacementColor":
            parameters.displacementMap = scope.getTexture(textureMap, child.ID);
            break;
          case "EmissiveColor":
            parameters.emissiveMap = scope.getTexture(textureMap, child.ID);
            if (parameters.emissiveMap !== void 0) {
              parameters.emissiveMap.colorSpace = import_three7.SRGBColorSpace;
            }
            break;
          case "NormalMap":
          case "Maya|TEX_normal_map":
            parameters.normalMap = scope.getTexture(textureMap, child.ID);
            break;
          case "ReflectionColor":
            parameters.envMap = scope.getTexture(textureMap, child.ID);
            if (parameters.envMap !== void 0) {
              parameters.envMap.mapping = import_three7.EquirectangularReflectionMapping;
              parameters.envMap.colorSpace = import_three7.SRGBColorSpace;
            }
            break;
          case "SpecularColor":
            parameters.specularMap = scope.getTexture(textureMap, child.ID);
            if (parameters.specularMap !== void 0) {
              parameters.specularMap.colorSpace = import_three7.SRGBColorSpace;
            }
            break;
          case "TransparentColor":
          case "TransparencyFactor":
            parameters.alphaMap = scope.getTexture(textureMap, child.ID);
            parameters.transparent = true;
            break;
          case "AmbientColor":
          case "ShininessExponent":
          // AKA glossiness map
          case "SpecularFactor":
          // AKA specularLevel
          case "VectorDisplacementColor":
          // NOTE: Seems to be a copy of DisplacementColor
          default:
            console.warn("THREE.FBXLoader: %s map is not supported in three.js, skipping texture.", type);
            break;
        }
      });
      return parameters;
    }
    // get a texture from the textureMap for use by a material.
    getTexture(textureMap, id) {
      if ("LayeredTexture" in fbxTree.Objects && id in fbxTree.Objects.LayeredTexture) {
        console.warn("THREE.FBXLoader: layered textures are not supported in three.js. Discarding all but first layer.");
        id = connections.get(id).children[0].ID;
      }
      return textureMap.get(id);
    }
    // Parse nodes in FBXTree.Objects.Deformer
    // Deformer node can contain skinning or Vertex Cache animation data, however only skinning is supported here
    // Generates map of Skeleton-like objects for use later when generating and binding skeletons.
    parseDeformers() {
      const skeletons = {};
      const morphTargets = {};
      if ("Deformer" in fbxTree.Objects) {
        const DeformerNodes = fbxTree.Objects.Deformer;
        for (const nodeID in DeformerNodes) {
          const deformerNode = DeformerNodes[nodeID];
          const relationships = connections.get(parseInt(nodeID));
          if (deformerNode.attrType === "Skin") {
            const skeleton = this.parseSkeleton(relationships, DeformerNodes);
            skeleton.ID = nodeID;
            if (relationships.parents.length > 1) console.warn("THREE.FBXLoader: skeleton attached to more than one geometry is not supported.");
            skeleton.geometryID = relationships.parents[0].ID;
            skeletons[nodeID] = skeleton;
          } else if (deformerNode.attrType === "BlendShape") {
            const morphTarget = {
              id: nodeID
            };
            morphTarget.rawTargets = this.parseMorphTargets(relationships, DeformerNodes);
            morphTarget.id = nodeID;
            if (relationships.parents.length > 1) console.warn("THREE.FBXLoader: morph target attached to more than one geometry is not supported.");
            morphTargets[nodeID] = morphTarget;
          }
        }
      }
      return {
        skeletons,
        morphTargets
      };
    }
    // Parse single nodes in FBXTree.Objects.Deformer
    // The top level skeleton node has type 'Skin' and sub nodes have type 'Cluster'
    // Each skin node represents a skeleton and each cluster node represents a bone
    parseSkeleton(relationships, deformerNodes) {
      const rawBones = [];
      relationships.children.forEach(function(child) {
        const boneNode = deformerNodes[child.ID];
        if (boneNode.attrType !== "Cluster") return;
        const rawBone = {
          ID: child.ID,
          indices: [],
          weights: [],
          transformLink: new import_three7.Matrix4().fromArray(boneNode.TransformLink.a)
          // transform: new Matrix4().fromArray( boneNode.Transform.a ),
          // linkMode: boneNode.Mode,
        };
        if ("Indexes" in boneNode) {
          rawBone.indices = boneNode.Indexes.a;
          rawBone.weights = boneNode.Weights.a;
        }
        rawBones.push(rawBone);
      });
      return {
        rawBones,
        bones: []
      };
    }
    // The top level morph deformer node has type "BlendShape" and sub nodes have type "BlendShapeChannel"
    parseMorphTargets(relationships, deformerNodes) {
      const rawMorphTargets = [];
      for (let i2 = 0; i2 < relationships.children.length; i2++) {
        const child = relationships.children[i2];
        const morphTargetNode = deformerNodes[child.ID];
        const rawMorphTarget = {
          name: morphTargetNode.attrName,
          initialWeight: morphTargetNode.DeformPercent,
          id: morphTargetNode.id,
          fullWeights: morphTargetNode.FullWeights.a
        };
        if (morphTargetNode.attrType !== "BlendShapeChannel") return;
        rawMorphTarget.geoID = connections.get(parseInt(child.ID)).children.filter(function(child2) {
          return child2.relationship === void 0;
        })[0].ID;
        rawMorphTargets.push(rawMorphTarget);
      }
      return rawMorphTargets;
    }
    // create the main Group() to be returned by the loader
    parseScene(deformers, geometryMap, materialMap) {
      sceneGraph = new import_three7.Group();
      const modelMap = this.parseModels(deformers.skeletons, geometryMap, materialMap);
      const modelNodes = fbxTree.Objects.Model;
      const scope = this;
      modelMap.forEach(function(model) {
        const modelNode = modelNodes[model.ID];
        scope.setLookAtProperties(model, modelNode);
        const parentConnections = connections.get(model.ID).parents;
        parentConnections.forEach(function(connection) {
          const parent = modelMap.get(connection.ID);
          if (parent !== void 0) parent.add(model);
        });
        if (model.parent === null) {
          sceneGraph.add(model);
        }
      });
      this.bindSkeleton(deformers.skeletons, geometryMap, modelMap);
      this.addGlobalSceneSettings();
      sceneGraph.traverse(function(node) {
        if (node.userData.transformData) {
          if (node.parent) {
            node.userData.transformData.parentMatrix = node.parent.matrix;
            node.userData.transformData.parentMatrixWorld = node.parent.matrixWorld;
          }
          const transform = generateTransform(node.userData.transformData);
          node.applyMatrix4(transform);
          node.updateWorldMatrix();
        }
      });
      const animations = new AnimationParser().parse();
      if (sceneGraph.children.length === 1 && sceneGraph.children[0].isGroup) {
        sceneGraph.children[0].animations = animations;
        sceneGraph = sceneGraph.children[0];
      }
      sceneGraph.animations = animations;
    }
    // parse nodes in FBXTree.Objects.Model
    parseModels(skeletons, geometryMap, materialMap) {
      const modelMap = /* @__PURE__ */ new Map();
      const modelNodes = fbxTree.Objects.Model;
      for (const nodeID in modelNodes) {
        const id = parseInt(nodeID);
        const node = modelNodes[nodeID];
        const relationships = connections.get(id);
        let model = this.buildSkeleton(relationships, skeletons, id, node.attrName);
        if (!model) {
          switch (node.attrType) {
            case "Camera":
              model = this.createCamera(relationships);
              break;
            case "Light":
              model = this.createLight(relationships);
              break;
            case "Mesh":
              model = this.createMesh(relationships, geometryMap, materialMap);
              break;
            case "NurbsCurve":
              model = this.createCurve(relationships, geometryMap);
              break;
            case "LimbNode":
            case "Root":
              model = new import_three7.Bone();
              break;
            case "Null":
            default:
              model = new import_three7.Group();
              break;
          }
          model.name = node.attrName ? import_three7.PropertyBinding.sanitizeNodeName(node.attrName) : "";
          model.userData.originalName = node.attrName;
          model.ID = id;
        }
        this.getTransformData(model, node);
        modelMap.set(id, model);
      }
      return modelMap;
    }
    buildSkeleton(relationships, skeletons, id, name) {
      let bone = null;
      relationships.parents.forEach(function(parent) {
        for (const ID in skeletons) {
          const skeleton = skeletons[ID];
          skeleton.rawBones.forEach(function(rawBone, i2) {
            if (rawBone.ID === parent.ID) {
              const subBone = bone;
              bone = new import_three7.Bone();
              bone.matrixWorld.copy(rawBone.transformLink);
              bone.name = name ? import_three7.PropertyBinding.sanitizeNodeName(name) : "";
              bone.userData.originalName = name;
              bone.ID = id;
              skeleton.bones[i2] = bone;
              if (subBone !== null) {
                bone.add(subBone);
              }
            }
          });
        }
      });
      return bone;
    }
    // create a PerspectiveCamera or OrthographicCamera
    createCamera(relationships) {
      let model;
      let cameraAttribute;
      relationships.children.forEach(function(child) {
        const attr = fbxTree.Objects.NodeAttribute[child.ID];
        if (attr !== void 0) {
          cameraAttribute = attr;
        }
      });
      if (cameraAttribute === void 0) {
        model = new import_three7.Object3D();
      } else {
        let type = 0;
        if (cameraAttribute.CameraProjectionType !== void 0 && cameraAttribute.CameraProjectionType.value === 1) {
          type = 1;
        }
        let nearClippingPlane = 1;
        if (cameraAttribute.NearPlane !== void 0) {
          nearClippingPlane = cameraAttribute.NearPlane.value / 1e3;
        }
        let farClippingPlane = 1e3;
        if (cameraAttribute.FarPlane !== void 0) {
          farClippingPlane = cameraAttribute.FarPlane.value / 1e3;
        }
        let width = window.innerWidth;
        let height = window.innerHeight;
        if (cameraAttribute.AspectWidth !== void 0 && cameraAttribute.AspectHeight !== void 0) {
          width = cameraAttribute.AspectWidth.value;
          height = cameraAttribute.AspectHeight.value;
        }
        const aspect = width / height;
        let fov = 45;
        if (cameraAttribute.FieldOfView !== void 0) {
          fov = cameraAttribute.FieldOfView.value;
        }
        const focalLength = cameraAttribute.FocalLength ? cameraAttribute.FocalLength.value : null;
        switch (type) {
          case 0:
            model = new import_three7.PerspectiveCamera(fov, aspect, nearClippingPlane, farClippingPlane);
            if (focalLength !== null) model.setFocalLength(focalLength);
            break;
          case 1:
            model = new import_three7.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, nearClippingPlane, farClippingPlane);
            break;
          default:
            console.warn("THREE.FBXLoader: Unknown camera type " + type + ".");
            model = new import_three7.Object3D();
            break;
        }
      }
      return model;
    }
    // Create a DirectionalLight, PointLight or SpotLight
    createLight(relationships) {
      let model;
      let lightAttribute;
      relationships.children.forEach(function(child) {
        const attr = fbxTree.Objects.NodeAttribute[child.ID];
        if (attr !== void 0) {
          lightAttribute = attr;
        }
      });
      if (lightAttribute === void 0) {
        model = new import_three7.Object3D();
      } else {
        let type;
        if (lightAttribute.LightType === void 0) {
          type = 0;
        } else {
          type = lightAttribute.LightType.value;
        }
        let color = 16777215;
        if (lightAttribute.Color !== void 0) {
          color = new import_three7.Color().fromArray(lightAttribute.Color.value).convertSRGBToLinear();
        }
        let intensity = lightAttribute.Intensity === void 0 ? 1 : lightAttribute.Intensity.value / 100;
        if (lightAttribute.CastLightOnObject !== void 0 && lightAttribute.CastLightOnObject.value === 0) {
          intensity = 0;
        }
        let distance = 0;
        if (lightAttribute.FarAttenuationEnd !== void 0) {
          if (lightAttribute.EnableFarAttenuation !== void 0 && lightAttribute.EnableFarAttenuation.value === 0) {
            distance = 0;
          } else {
            distance = lightAttribute.FarAttenuationEnd.value;
          }
        }
        const decay = 1;
        switch (type) {
          case 0:
            model = new import_three7.PointLight(color, intensity, distance, decay);
            break;
          case 1:
            model = new import_three7.DirectionalLight(color, intensity);
            break;
          case 2:
            let angle = Math.PI / 3;
            if (lightAttribute.InnerAngle !== void 0) {
              angle = import_three7.MathUtils.degToRad(lightAttribute.InnerAngle.value);
            }
            let penumbra = 0;
            if (lightAttribute.OuterAngle !== void 0) {
              penumbra = import_three7.MathUtils.degToRad(lightAttribute.OuterAngle.value);
              penumbra = Math.max(penumbra, 1);
            }
            model = new import_three7.SpotLight(color, intensity, distance, angle, penumbra, decay);
            break;
          default:
            console.warn("THREE.FBXLoader: Unknown light type " + lightAttribute.LightType.value + ", defaulting to a PointLight.");
            model = new import_three7.PointLight(color, intensity);
            break;
        }
        if (lightAttribute.CastShadows !== void 0 && lightAttribute.CastShadows.value === 1) {
          model.castShadow = true;
        }
      }
      return model;
    }
    createMesh(relationships, geometryMap, materialMap) {
      let model;
      let geometry = null;
      let material = null;
      const materials = [];
      relationships.children.forEach(function(child) {
        if (geometryMap.has(child.ID)) {
          geometry = geometryMap.get(child.ID);
        }
        if (materialMap.has(child.ID)) {
          materials.push(materialMap.get(child.ID));
        }
      });
      if (materials.length > 1) {
        material = materials;
      } else if (materials.length > 0) {
        material = materials[0];
      } else {
        material = new import_three7.MeshPhongMaterial({
          name: import_three7.Loader.DEFAULT_MATERIAL_NAME,
          color: 13421772
        });
        materials.push(material);
      }
      if ("color" in geometry.attributes) {
        materials.forEach(function(material2) {
          material2.vertexColors = true;
        });
      }
      if (geometry.FBX_Deformer) {
        model = new import_three7.SkinnedMesh(geometry, material);
        model.normalizeSkinWeights();
      } else {
        model = new import_three7.Mesh(geometry, material);
      }
      return model;
    }
    createCurve(relationships, geometryMap) {
      const geometry = relationships.children.reduce(function(geo, child) {
        if (geometryMap.has(child.ID)) geo = geometryMap.get(child.ID);
        return geo;
      }, null);
      const material = new import_three7.LineBasicMaterial({
        name: import_three7.Loader.DEFAULT_MATERIAL_NAME,
        color: 3342591,
        linewidth: 1
      });
      return new import_three7.Line(geometry, material);
    }
    // parse the model node for transform data
    getTransformData(model, modelNode) {
      const transformData = {};
      if ("InheritType" in modelNode) transformData.inheritType = parseInt(modelNode.InheritType.value);
      if ("RotationOrder" in modelNode) transformData.eulerOrder = getEulerOrder(modelNode.RotationOrder.value);
      else transformData.eulerOrder = "ZYX";
      if ("Lcl_Translation" in modelNode) transformData.translation = modelNode.Lcl_Translation.value;
      if ("PreRotation" in modelNode) transformData.preRotation = modelNode.PreRotation.value;
      if ("Lcl_Rotation" in modelNode) transformData.rotation = modelNode.Lcl_Rotation.value;
      if ("PostRotation" in modelNode) transformData.postRotation = modelNode.PostRotation.value;
      if ("Lcl_Scaling" in modelNode) transformData.scale = modelNode.Lcl_Scaling.value;
      if ("ScalingOffset" in modelNode) transformData.scalingOffset = modelNode.ScalingOffset.value;
      if ("ScalingPivot" in modelNode) transformData.scalingPivot = modelNode.ScalingPivot.value;
      if ("RotationOffset" in modelNode) transformData.rotationOffset = modelNode.RotationOffset.value;
      if ("RotationPivot" in modelNode) transformData.rotationPivot = modelNode.RotationPivot.value;
      model.userData.transformData = transformData;
    }
    setLookAtProperties(model, modelNode) {
      if ("LookAtProperty" in modelNode) {
        const children = connections.get(model.ID).children;
        children.forEach(function(child) {
          if (child.relationship === "LookAtProperty") {
            const lookAtTarget = fbxTree.Objects.Model[child.ID];
            if ("Lcl_Translation" in lookAtTarget) {
              const pos = lookAtTarget.Lcl_Translation.value;
              if (model.target !== void 0) {
                model.target.position.fromArray(pos);
                sceneGraph.add(model.target);
              } else {
                model.lookAt(new import_three7.Vector3().fromArray(pos));
              }
            }
          }
        });
      }
    }
    bindSkeleton(skeletons, geometryMap, modelMap) {
      const bindMatrices = this.parsePoseNodes();
      for (const ID in skeletons) {
        const skeleton = skeletons[ID];
        const parents = connections.get(parseInt(skeleton.ID)).parents;
        parents.forEach(function(parent) {
          if (geometryMap.has(parent.ID)) {
            const geoID = parent.ID;
            const geoRelationships = connections.get(geoID);
            geoRelationships.parents.forEach(function(geoConnParent) {
              if (modelMap.has(geoConnParent.ID)) {
                const model = modelMap.get(geoConnParent.ID);
                model.bind(new import_three7.Skeleton(skeleton.bones), bindMatrices[geoConnParent.ID]);
              }
            });
          }
        });
      }
    }
    parsePoseNodes() {
      const bindMatrices = {};
      if ("Pose" in fbxTree.Objects) {
        const BindPoseNode = fbxTree.Objects.Pose;
        for (const nodeID in BindPoseNode) {
          if (BindPoseNode[nodeID].attrType === "BindPose" && BindPoseNode[nodeID].NbPoseNodes > 0) {
            const poseNodes = BindPoseNode[nodeID].PoseNode;
            if (Array.isArray(poseNodes)) {
              poseNodes.forEach(function(poseNode) {
                bindMatrices[poseNode.Node] = new import_three7.Matrix4().fromArray(poseNode.Matrix.a);
              });
            } else {
              bindMatrices[poseNodes.Node] = new import_three7.Matrix4().fromArray(poseNodes.Matrix.a);
            }
          }
        }
      }
      return bindMatrices;
    }
    addGlobalSceneSettings() {
      if ("GlobalSettings" in fbxTree) {
        if ("AmbientColor" in fbxTree.GlobalSettings) {
          const ambientColor = fbxTree.GlobalSettings.AmbientColor.value;
          const r = ambientColor[0];
          const g = ambientColor[1];
          const b = ambientColor[2];
          if (r !== 0 || g !== 0 || b !== 0) {
            const color = new import_three7.Color(r, g, b).convertSRGBToLinear();
            sceneGraph.add(new import_three7.AmbientLight(color, 1));
          }
        }
        if ("UnitScaleFactor" in fbxTree.GlobalSettings) {
          sceneGraph.userData.unitScaleFactor = fbxTree.GlobalSettings.UnitScaleFactor.value;
        }
      }
    }
  };
  var GeometryParser = class {
    constructor() {
      this.negativeMaterialIndices = false;
    }
    // Parse nodes in FBXTree.Objects.Geometry
    parse(deformers) {
      const geometryMap = /* @__PURE__ */ new Map();
      if ("Geometry" in fbxTree.Objects) {
        const geoNodes = fbxTree.Objects.Geometry;
        for (const nodeID in geoNodes) {
          const relationships = connections.get(parseInt(nodeID));
          const geo = this.parseGeometry(relationships, geoNodes[nodeID], deformers);
          geometryMap.set(parseInt(nodeID), geo);
        }
      }
      if (this.negativeMaterialIndices === true) {
        console.warn("THREE.FBXLoader: The FBX file contains invalid (negative) material indices. The asset might not render as expected.");
      }
      return geometryMap;
    }
    // Parse single node in FBXTree.Objects.Geometry
    parseGeometry(relationships, geoNode, deformers) {
      switch (geoNode.attrType) {
        case "Mesh":
          return this.parseMeshGeometry(relationships, geoNode, deformers);
          break;
        case "NurbsCurve":
          return this.parseNurbsGeometry(geoNode);
          break;
      }
    }
    // Parse single node mesh geometry in FBXTree.Objects.Geometry
    parseMeshGeometry(relationships, geoNode, deformers) {
      const skeletons = deformers.skeletons;
      const morphTargets = [];
      const modelNodes = relationships.parents.map(function(parent) {
        return fbxTree.Objects.Model[parent.ID];
      });
      if (modelNodes.length === 0) return;
      const skeleton = relationships.children.reduce(function(skeleton2, child) {
        if (skeletons[child.ID] !== void 0) skeleton2 = skeletons[child.ID];
        return skeleton2;
      }, null);
      relationships.children.forEach(function(child) {
        if (deformers.morphTargets[child.ID] !== void 0) {
          morphTargets.push(deformers.morphTargets[child.ID]);
        }
      });
      const modelNode = modelNodes[0];
      const transformData = {};
      if ("RotationOrder" in modelNode) transformData.eulerOrder = getEulerOrder(modelNode.RotationOrder.value);
      if ("InheritType" in modelNode) transformData.inheritType = parseInt(modelNode.InheritType.value);
      if ("GeometricTranslation" in modelNode) transformData.translation = modelNode.GeometricTranslation.value;
      if ("GeometricRotation" in modelNode) transformData.rotation = modelNode.GeometricRotation.value;
      if ("GeometricScaling" in modelNode) transformData.scale = modelNode.GeometricScaling.value;
      const transform = generateTransform(transformData);
      return this.genGeometry(geoNode, skeleton, morphTargets, transform);
    }
    // Generate a BufferGeometry from a node in FBXTree.Objects.Geometry
    genGeometry(geoNode, skeleton, morphTargets, preTransform) {
      const geo = new import_three7.BufferGeometry();
      if (geoNode.attrName) geo.name = geoNode.attrName;
      const geoInfo = this.parseGeoNode(geoNode, skeleton);
      const buffers = this.genBuffers(geoInfo);
      const positionAttribute = new import_three7.Float32BufferAttribute(buffers.vertex, 3);
      positionAttribute.applyMatrix4(preTransform);
      geo.setAttribute("position", positionAttribute);
      if (buffers.colors.length > 0) {
        geo.setAttribute("color", new import_three7.Float32BufferAttribute(buffers.colors, 3));
      }
      if (skeleton) {
        geo.setAttribute("skinIndex", new import_three7.Uint16BufferAttribute(buffers.weightsIndices, 4));
        geo.setAttribute("skinWeight", new import_three7.Float32BufferAttribute(buffers.vertexWeights, 4));
        geo.FBX_Deformer = skeleton;
      }
      if (buffers.normal.length > 0) {
        const normalMatrix = new import_three7.Matrix3().getNormalMatrix(preTransform);
        const normalAttribute = new import_three7.Float32BufferAttribute(buffers.normal, 3);
        normalAttribute.applyNormalMatrix(normalMatrix);
        geo.setAttribute("normal", normalAttribute);
      }
      buffers.uvs.forEach(function(uvBuffer, i2) {
        const name = i2 === 0 ? "uv" : `uv${i2}`;
        geo.setAttribute(name, new import_three7.Float32BufferAttribute(buffers.uvs[i2], 2));
      });
      if (geoInfo.material && geoInfo.material.mappingType !== "AllSame") {
        let prevMaterialIndex = buffers.materialIndex[0];
        let startIndex = 0;
        buffers.materialIndex.forEach(function(currentIndex, i2) {
          if (currentIndex !== prevMaterialIndex) {
            geo.addGroup(startIndex, i2 - startIndex, prevMaterialIndex);
            prevMaterialIndex = currentIndex;
            startIndex = i2;
          }
        });
        if (geo.groups.length > 0) {
          const lastGroup = geo.groups[geo.groups.length - 1];
          const lastIndex = lastGroup.start + lastGroup.count;
          if (lastIndex !== buffers.materialIndex.length) {
            geo.addGroup(lastIndex, buffers.materialIndex.length - lastIndex, prevMaterialIndex);
          }
        }
        if (geo.groups.length === 0) {
          geo.addGroup(0, buffers.materialIndex.length, buffers.materialIndex[0]);
        }
      }
      this.addMorphTargets(geo, geoNode, morphTargets, preTransform);
      return geo;
    }
    parseGeoNode(geoNode, skeleton) {
      const geoInfo = {};
      geoInfo.vertexPositions = geoNode.Vertices !== void 0 ? geoNode.Vertices.a : [];
      geoInfo.vertexIndices = geoNode.PolygonVertexIndex !== void 0 ? geoNode.PolygonVertexIndex.a : [];
      if (geoNode.LayerElementColor) {
        geoInfo.color = this.parseVertexColors(geoNode.LayerElementColor[0]);
      }
      if (geoNode.LayerElementMaterial) {
        geoInfo.material = this.parseMaterialIndices(geoNode.LayerElementMaterial[0]);
      }
      if (geoNode.LayerElementNormal) {
        geoInfo.normal = this.parseNormals(geoNode.LayerElementNormal[0]);
      }
      if (geoNode.LayerElementUV) {
        geoInfo.uv = [];
        let i2 = 0;
        while (geoNode.LayerElementUV[i2]) {
          if (geoNode.LayerElementUV[i2].UV) {
            geoInfo.uv.push(this.parseUVs(geoNode.LayerElementUV[i2]));
          }
          i2++;
        }
      }
      geoInfo.weightTable = {};
      if (skeleton !== null) {
        geoInfo.skeleton = skeleton;
        skeleton.rawBones.forEach(function(rawBone, i2) {
          rawBone.indices.forEach(function(index, j) {
            if (geoInfo.weightTable[index] === void 0) geoInfo.weightTable[index] = [];
            geoInfo.weightTable[index].push({
              id: i2,
              weight: rawBone.weights[j]
            });
          });
        });
      }
      return geoInfo;
    }
    genBuffers(geoInfo) {
      const buffers = {
        vertex: [],
        normal: [],
        colors: [],
        uvs: [],
        materialIndex: [],
        vertexWeights: [],
        weightsIndices: []
      };
      let polygonIndex = 0;
      let faceLength = 0;
      let displayedWeightsWarning = false;
      let facePositionIndexes = [];
      let faceNormals = [];
      let faceColors = [];
      let faceUVs = [];
      let faceWeights = [];
      let faceWeightIndices = [];
      const scope = this;
      geoInfo.vertexIndices.forEach(function(vertexIndex, polygonVertexIndex) {
        let materialIndex;
        let endOfFace = false;
        if (vertexIndex < 0) {
          vertexIndex = vertexIndex ^ -1;
          endOfFace = true;
        }
        let weightIndices = [];
        let weights = [];
        facePositionIndexes.push(vertexIndex * 3, vertexIndex * 3 + 1, vertexIndex * 3 + 2);
        if (geoInfo.color) {
          const data = getData(polygonVertexIndex, polygonIndex, vertexIndex, geoInfo.color);
          faceColors.push(data[0], data[1], data[2]);
        }
        if (geoInfo.skeleton) {
          if (geoInfo.weightTable[vertexIndex] !== void 0) {
            geoInfo.weightTable[vertexIndex].forEach(function(wt) {
              weights.push(wt.weight);
              weightIndices.push(wt.id);
            });
          }
          if (weights.length > 4) {
            if (!displayedWeightsWarning) {
              console.warn("THREE.FBXLoader: Vertex has more than 4 skinning weights assigned to vertex. Deleting additional weights.");
              displayedWeightsWarning = true;
            }
            const wIndex = [0, 0, 0, 0];
            const Weight = [0, 0, 0, 0];
            weights.forEach(function(weight, weightIndex) {
              let currentWeight = weight;
              let currentIndex = weightIndices[weightIndex];
              Weight.forEach(function(comparedWeight, comparedWeightIndex, comparedWeightArray) {
                if (currentWeight > comparedWeight) {
                  comparedWeightArray[comparedWeightIndex] = currentWeight;
                  currentWeight = comparedWeight;
                  const tmp = wIndex[comparedWeightIndex];
                  wIndex[comparedWeightIndex] = currentIndex;
                  currentIndex = tmp;
                }
              });
            });
            weightIndices = wIndex;
            weights = Weight;
          }
          while (weights.length < 4) {
            weights.push(0);
            weightIndices.push(0);
          }
          for (let i2 = 0; i2 < 4; ++i2) {
            faceWeights.push(weights[i2]);
            faceWeightIndices.push(weightIndices[i2]);
          }
        }
        if (geoInfo.normal) {
          const data = getData(polygonVertexIndex, polygonIndex, vertexIndex, geoInfo.normal);
          faceNormals.push(data[0], data[1], data[2]);
        }
        if (geoInfo.material && geoInfo.material.mappingType !== "AllSame") {
          materialIndex = getData(polygonVertexIndex, polygonIndex, vertexIndex, geoInfo.material)[0];
          if (materialIndex < 0) {
            scope.negativeMaterialIndices = true;
            materialIndex = 0;
          }
        }
        if (geoInfo.uv) {
          geoInfo.uv.forEach(function(uv, i2) {
            const data = getData(polygonVertexIndex, polygonIndex, vertexIndex, uv);
            if (faceUVs[i2] === void 0) {
              faceUVs[i2] = [];
            }
            faceUVs[i2].push(data[0]);
            faceUVs[i2].push(data[1]);
          });
        }
        faceLength++;
        if (endOfFace) {
          scope.genFace(buffers, geoInfo, facePositionIndexes, materialIndex, faceNormals, faceColors, faceUVs, faceWeights, faceWeightIndices, faceLength);
          polygonIndex++;
          faceLength = 0;
          facePositionIndexes = [];
          faceNormals = [];
          faceColors = [];
          faceUVs = [];
          faceWeights = [];
          faceWeightIndices = [];
        }
      });
      return buffers;
    }
    // See https://www.khronos.org/opengl/wiki/Calculating_a_Surface_Normal
    getNormalNewell(vertices) {
      const normal = new import_three7.Vector3(0, 0, 0);
      for (let i2 = 0; i2 < vertices.length; i2++) {
        const current = vertices[i2];
        const next = vertices[(i2 + 1) % vertices.length];
        normal.x += (current.y - next.y) * (current.z + next.z);
        normal.y += (current.z - next.z) * (current.x + next.x);
        normal.z += (current.x - next.x) * (current.y + next.y);
      }
      normal.normalize();
      return normal;
    }
    getNormalTangentAndBitangent(vertices) {
      const normalVector = this.getNormalNewell(vertices);
      const up = Math.abs(normalVector.z) > 0.5 ? new import_three7.Vector3(0, 1, 0) : new import_three7.Vector3(0, 0, 1);
      const tangent = up.cross(normalVector).normalize();
      const bitangent = normalVector.clone().cross(tangent).normalize();
      return {
        normal: normalVector,
        tangent,
        bitangent
      };
    }
    flattenVertex(vertex, normalTangent, normalBitangent) {
      return new import_three7.Vector2(
        vertex.dot(normalTangent),
        vertex.dot(normalBitangent)
      );
    }
    // Generate data for a single face in a geometry. If the face is a quad then split it into 2 tris
    genFace(buffers, geoInfo, facePositionIndexes, materialIndex, faceNormals, faceColors, faceUVs, faceWeights, faceWeightIndices, faceLength) {
      let triangles;
      if (faceLength > 3) {
        const vertices = [];
        for (let i2 = 0; i2 < facePositionIndexes.length; i2 += 3) {
          vertices.push(new import_three7.Vector3(
            geoInfo.vertexPositions[facePositionIndexes[i2]],
            geoInfo.vertexPositions[facePositionIndexes[i2 + 1]],
            geoInfo.vertexPositions[facePositionIndexes[i2 + 2]]
          ));
        }
        const { tangent, bitangent } = this.getNormalTangentAndBitangent(vertices);
        const triangulationInput = [];
        for (const vertex of vertices) {
          triangulationInput.push(this.flattenVertex(vertex, tangent, bitangent));
        }
        triangles = import_three7.ShapeUtils.triangulateShape(triangulationInput, []);
      } else {
        triangles = [[0, 1, 2]];
      }
      for (const [i0, i1, i2] of triangles) {
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i0 * 3]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i0 * 3 + 1]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i0 * 3 + 2]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i1 * 3]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i1 * 3 + 1]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i1 * 3 + 2]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i2 * 3]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i2 * 3 + 1]]);
        buffers.vertex.push(geoInfo.vertexPositions[facePositionIndexes[i2 * 3 + 2]]);
        if (geoInfo.skeleton) {
          buffers.vertexWeights.push(faceWeights[i0 * 4]);
          buffers.vertexWeights.push(faceWeights[i0 * 4 + 1]);
          buffers.vertexWeights.push(faceWeights[i0 * 4 + 2]);
          buffers.vertexWeights.push(faceWeights[i0 * 4 + 3]);
          buffers.vertexWeights.push(faceWeights[i1 * 4]);
          buffers.vertexWeights.push(faceWeights[i1 * 4 + 1]);
          buffers.vertexWeights.push(faceWeights[i1 * 4 + 2]);
          buffers.vertexWeights.push(faceWeights[i1 * 4 + 3]);
          buffers.vertexWeights.push(faceWeights[i2 * 4]);
          buffers.vertexWeights.push(faceWeights[i2 * 4 + 1]);
          buffers.vertexWeights.push(faceWeights[i2 * 4 + 2]);
          buffers.vertexWeights.push(faceWeights[i2 * 4 + 3]);
          buffers.weightsIndices.push(faceWeightIndices[i0 * 4]);
          buffers.weightsIndices.push(faceWeightIndices[i0 * 4 + 1]);
          buffers.weightsIndices.push(faceWeightIndices[i0 * 4 + 2]);
          buffers.weightsIndices.push(faceWeightIndices[i0 * 4 + 3]);
          buffers.weightsIndices.push(faceWeightIndices[i1 * 4]);
          buffers.weightsIndices.push(faceWeightIndices[i1 * 4 + 1]);
          buffers.weightsIndices.push(faceWeightIndices[i1 * 4 + 2]);
          buffers.weightsIndices.push(faceWeightIndices[i1 * 4 + 3]);
          buffers.weightsIndices.push(faceWeightIndices[i2 * 4]);
          buffers.weightsIndices.push(faceWeightIndices[i2 * 4 + 1]);
          buffers.weightsIndices.push(faceWeightIndices[i2 * 4 + 2]);
          buffers.weightsIndices.push(faceWeightIndices[i2 * 4 + 3]);
        }
        if (geoInfo.color) {
          buffers.colors.push(faceColors[i0 * 3]);
          buffers.colors.push(faceColors[i0 * 3 + 1]);
          buffers.colors.push(faceColors[i0 * 3 + 2]);
          buffers.colors.push(faceColors[i1 * 3]);
          buffers.colors.push(faceColors[i1 * 3 + 1]);
          buffers.colors.push(faceColors[i1 * 3 + 2]);
          buffers.colors.push(faceColors[i2 * 3]);
          buffers.colors.push(faceColors[i2 * 3 + 1]);
          buffers.colors.push(faceColors[i2 * 3 + 2]);
        }
        if (geoInfo.material && geoInfo.material.mappingType !== "AllSame") {
          buffers.materialIndex.push(materialIndex);
          buffers.materialIndex.push(materialIndex);
          buffers.materialIndex.push(materialIndex);
        }
        if (geoInfo.normal) {
          buffers.normal.push(faceNormals[i0 * 3]);
          buffers.normal.push(faceNormals[i0 * 3 + 1]);
          buffers.normal.push(faceNormals[i0 * 3 + 2]);
          buffers.normal.push(faceNormals[i1 * 3]);
          buffers.normal.push(faceNormals[i1 * 3 + 1]);
          buffers.normal.push(faceNormals[i1 * 3 + 2]);
          buffers.normal.push(faceNormals[i2 * 3]);
          buffers.normal.push(faceNormals[i2 * 3 + 1]);
          buffers.normal.push(faceNormals[i2 * 3 + 2]);
        }
        if (geoInfo.uv) {
          geoInfo.uv.forEach(function(uv, j) {
            if (buffers.uvs[j] === void 0) buffers.uvs[j] = [];
            buffers.uvs[j].push(faceUVs[j][i0 * 2]);
            buffers.uvs[j].push(faceUVs[j][i0 * 2 + 1]);
            buffers.uvs[j].push(faceUVs[j][i1 * 2]);
            buffers.uvs[j].push(faceUVs[j][i1 * 2 + 1]);
            buffers.uvs[j].push(faceUVs[j][i2 * 2]);
            buffers.uvs[j].push(faceUVs[j][i2 * 2 + 1]);
          });
        }
      }
    }
    addMorphTargets(parentGeo, parentGeoNode, morphTargets, preTransform) {
      if (morphTargets.length === 0) return;
      parentGeo.morphTargetsRelative = true;
      parentGeo.morphAttributes.position = [];
      const scope = this;
      morphTargets.forEach(function(morphTarget) {
        morphTarget.rawTargets.forEach(function(rawTarget) {
          const morphGeoNode = fbxTree.Objects.Geometry[rawTarget.geoID];
          if (morphGeoNode !== void 0) {
            scope.genMorphGeometry(parentGeo, parentGeoNode, morphGeoNode, preTransform, rawTarget.name);
          }
        });
      });
    }
    // a morph geometry node is similar to a standard  node, and the node is also contained
    // in FBXTree.Objects.Geometry, however it can only have attributes for position, normal
    // and a special attribute Index defining which vertices of the original geometry are affected
    // Normal and position attributes only have data for the vertices that are affected by the morph
    genMorphGeometry(parentGeo, parentGeoNode, morphGeoNode, preTransform, name) {
      const vertexIndices = parentGeoNode.PolygonVertexIndex !== void 0 ? parentGeoNode.PolygonVertexIndex.a : [];
      const morphPositionsSparse = morphGeoNode.Vertices !== void 0 ? morphGeoNode.Vertices.a : [];
      const indices = morphGeoNode.Indexes !== void 0 ? morphGeoNode.Indexes.a : [];
      const length = parentGeo.attributes.position.count * 3;
      const morphPositions = new Float32Array(length);
      for (let i2 = 0; i2 < indices.length; i2++) {
        const morphIndex = indices[i2] * 3;
        morphPositions[morphIndex] = morphPositionsSparse[i2 * 3];
        morphPositions[morphIndex + 1] = morphPositionsSparse[i2 * 3 + 1];
        morphPositions[morphIndex + 2] = morphPositionsSparse[i2 * 3 + 2];
      }
      const morphGeoInfo = {
        vertexIndices,
        vertexPositions: morphPositions
      };
      const morphBuffers = this.genBuffers(morphGeoInfo);
      const positionAttribute = new import_three7.Float32BufferAttribute(morphBuffers.vertex, 3);
      positionAttribute.name = name || morphGeoNode.attrName;
      positionAttribute.applyMatrix4(preTransform);
      parentGeo.morphAttributes.position.push(positionAttribute);
    }
    // Parse normal from FBXTree.Objects.Geometry.LayerElementNormal if it exists
    parseNormals(NormalNode) {
      const mappingType = NormalNode.MappingInformationType;
      const referenceType = NormalNode.ReferenceInformationType;
      const buffer = NormalNode.Normals.a;
      let indexBuffer = [];
      if (referenceType === "IndexToDirect") {
        if ("NormalIndex" in NormalNode) {
          indexBuffer = NormalNode.NormalIndex.a;
        } else if ("NormalsIndex" in NormalNode) {
          indexBuffer = NormalNode.NormalsIndex.a;
        }
      }
      return {
        dataSize: 3,
        buffer,
        indices: indexBuffer,
        mappingType,
        referenceType
      };
    }
    // Parse UVs from FBXTree.Objects.Geometry.LayerElementUV if it exists
    parseUVs(UVNode) {
      const mappingType = UVNode.MappingInformationType;
      const referenceType = UVNode.ReferenceInformationType;
      const buffer = UVNode.UV.a;
      let indexBuffer = [];
      if (referenceType === "IndexToDirect") {
        indexBuffer = UVNode.UVIndex.a;
      }
      return {
        dataSize: 2,
        buffer,
        indices: indexBuffer,
        mappingType,
        referenceType
      };
    }
    // Parse Vertex Colors from FBXTree.Objects.Geometry.LayerElementColor if it exists
    parseVertexColors(ColorNode) {
      const mappingType = ColorNode.MappingInformationType;
      const referenceType = ColorNode.ReferenceInformationType;
      const buffer = ColorNode.Colors.a;
      let indexBuffer = [];
      if (referenceType === "IndexToDirect") {
        indexBuffer = ColorNode.ColorIndex.a;
      }
      for (let i2 = 0, c = new import_three7.Color(); i2 < buffer.length; i2 += 4) {
        c.fromArray(buffer, i2).convertSRGBToLinear().toArray(buffer, i2);
      }
      return {
        dataSize: 4,
        buffer,
        indices: indexBuffer,
        mappingType,
        referenceType
      };
    }
    // Parse mapping and material data in FBXTree.Objects.Geometry.LayerElementMaterial if it exists
    parseMaterialIndices(MaterialNode) {
      const mappingType = MaterialNode.MappingInformationType;
      const referenceType = MaterialNode.ReferenceInformationType;
      if (mappingType === "NoMappingInformation") {
        return {
          dataSize: 1,
          buffer: [0],
          indices: [0],
          mappingType: "AllSame",
          referenceType
        };
      }
      const materialIndexBuffer = MaterialNode.Materials.a;
      const materialIndices = [];
      for (let i2 = 0; i2 < materialIndexBuffer.length; ++i2) {
        materialIndices.push(i2);
      }
      return {
        dataSize: 1,
        buffer: materialIndexBuffer,
        indices: materialIndices,
        mappingType,
        referenceType
      };
    }
    // Generate a NurbGeometry from a node in FBXTree.Objects.Geometry
    parseNurbsGeometry(geoNode) {
      const order = parseInt(geoNode.Order);
      if (isNaN(order)) {
        console.error("THREE.FBXLoader: Invalid Order %s given for geometry ID: %s", geoNode.Order, geoNode.id);
        return new import_three7.BufferGeometry();
      }
      const degree = order - 1;
      const knots = geoNode.KnotVector.a;
      const controlPoints = [];
      const pointsValues = geoNode.Points.a;
      for (let i2 = 0, l = pointsValues.length; i2 < l; i2 += 4) {
        controlPoints.push(new import_three7.Vector4().fromArray(pointsValues, i2));
      }
      let startKnot, endKnot;
      if (geoNode.Form === "Closed") {
        controlPoints.push(controlPoints[0]);
      } else if (geoNode.Form === "Periodic") {
        startKnot = degree;
        endKnot = knots.length - 1 - startKnot;
        for (let i2 = 0; i2 < degree; ++i2) {
          controlPoints.push(controlPoints[i2]);
        }
      }
      const curve = new NURBSCurve(degree, knots, controlPoints, startKnot, endKnot);
      const points = curve.getPoints(controlPoints.length * 12);
      return new import_three7.BufferGeometry().setFromPoints(points);
    }
  };
  var AnimationParser = class {
    // take raw animation clips and turn them into three.js animation clips
    parse() {
      const animationClips = [];
      const rawClips = this.parseClips();
      if (rawClips !== void 0) {
        for (const key in rawClips) {
          const rawClip = rawClips[key];
          const clip = this.addClip(rawClip);
          animationClips.push(clip);
        }
      }
      return animationClips;
    }
    parseClips() {
      if (fbxTree.Objects.AnimationCurve === void 0) return void 0;
      const curveNodesMap = this.parseAnimationCurveNodes();
      this.parseAnimationCurves(curveNodesMap);
      const layersMap = this.parseAnimationLayers(curveNodesMap);
      const rawClips = this.parseAnimStacks(layersMap);
      return rawClips;
    }
    // parse nodes in FBXTree.Objects.AnimationCurveNode
    // each AnimationCurveNode holds data for an animation transform for a model (e.g. left arm rotation )
    // and is referenced by an AnimationLayer
    parseAnimationCurveNodes() {
      const rawCurveNodes = fbxTree.Objects.AnimationCurveNode;
      const curveNodesMap = /* @__PURE__ */ new Map();
      for (const nodeID in rawCurveNodes) {
        const rawCurveNode = rawCurveNodes[nodeID];
        if (rawCurveNode.attrName.match(/S|R|T|DeformPercent/) !== null) {
          const curveNode = {
            id: rawCurveNode.id,
            attr: rawCurveNode.attrName,
            curves: {}
          };
          curveNodesMap.set(curveNode.id, curveNode);
        }
      }
      return curveNodesMap;
    }
    // parse nodes in FBXTree.Objects.AnimationCurve and connect them up to
    // previously parsed AnimationCurveNodes. Each AnimationCurve holds data for a single animated
    // axis ( e.g. times and values of x rotation)
    parseAnimationCurves(curveNodesMap) {
      const rawCurves = fbxTree.Objects.AnimationCurve;
      for (const nodeID in rawCurves) {
        const animationCurve = {
          id: rawCurves[nodeID].id,
          times: rawCurves[nodeID].KeyTime.a.map(convertFBXTimeToSeconds),
          values: rawCurves[nodeID].KeyValueFloat.a
        };
        const relationships = connections.get(animationCurve.id);
        if (relationships !== void 0) {
          const animationCurveID = relationships.parents[0].ID;
          const animationCurveRelationship = relationships.parents[0].relationship;
          if (animationCurveRelationship.match(/X/)) {
            curveNodesMap.get(animationCurveID).curves["x"] = animationCurve;
          } else if (animationCurveRelationship.match(/Y/)) {
            curveNodesMap.get(animationCurveID).curves["y"] = animationCurve;
          } else if (animationCurveRelationship.match(/Z/)) {
            curveNodesMap.get(animationCurveID).curves["z"] = animationCurve;
          } else if (animationCurveRelationship.match(/DeformPercent/) && curveNodesMap.has(animationCurveID)) {
            curveNodesMap.get(animationCurveID).curves["morph"] = animationCurve;
          }
        }
      }
    }
    // parse nodes in FBXTree.Objects.AnimationLayer. Each layers holds references
    // to various AnimationCurveNodes and is referenced by an AnimationStack node
    // note: theoretically a stack can have multiple layers, however in practice there always seems to be one per stack
    parseAnimationLayers(curveNodesMap) {
      const rawLayers = fbxTree.Objects.AnimationLayer;
      const layersMap = /* @__PURE__ */ new Map();
      for (const nodeID in rawLayers) {
        const layerCurveNodes = [];
        const connection = connections.get(parseInt(nodeID));
        if (connection !== void 0) {
          const children = connection.children;
          children.forEach(function(child, i2) {
            if (curveNodesMap.has(child.ID)) {
              const curveNode = curveNodesMap.get(child.ID);
              if (curveNode.curves.x !== void 0 || curveNode.curves.y !== void 0 || curveNode.curves.z !== void 0) {
                if (layerCurveNodes[i2] === void 0) {
                  const modelID = connections.get(child.ID).parents.filter(function(parent) {
                    return parent.relationship !== void 0;
                  })[0].ID;
                  if (modelID !== void 0) {
                    const rawModel = fbxTree.Objects.Model[modelID.toString()];
                    if (rawModel === void 0) {
                      console.warn("THREE.FBXLoader: Encountered a unused curve.", child);
                      return;
                    }
                    const node = {
                      modelName: rawModel.attrName ? import_three7.PropertyBinding.sanitizeNodeName(rawModel.attrName) : "",
                      ID: rawModel.id,
                      initialPosition: [0, 0, 0],
                      initialRotation: [0, 0, 0],
                      initialScale: [1, 1, 1]
                    };
                    sceneGraph.traverse(function(child2) {
                      if (child2.ID === rawModel.id) {
                        node.transform = child2.matrix;
                        if (child2.userData.transformData) node.eulerOrder = child2.userData.transformData.eulerOrder;
                      }
                    });
                    if (!node.transform) node.transform = new import_three7.Matrix4();
                    if ("PreRotation" in rawModel) node.preRotation = rawModel.PreRotation.value;
                    if ("PostRotation" in rawModel) node.postRotation = rawModel.PostRotation.value;
                    layerCurveNodes[i2] = node;
                  }
                }
                if (layerCurveNodes[i2]) layerCurveNodes[i2][curveNode.attr] = curveNode;
              } else if (curveNode.curves.morph !== void 0) {
                if (layerCurveNodes[i2] === void 0) {
                  const deformerID = connections.get(child.ID).parents.filter(function(parent) {
                    return parent.relationship !== void 0;
                  })[0].ID;
                  const morpherID = connections.get(deformerID).parents[0].ID;
                  const geoID = connections.get(morpherID).parents[0].ID;
                  const modelID = connections.get(geoID).parents[0].ID;
                  const rawModel = fbxTree.Objects.Model[modelID];
                  const node = {
                    modelName: rawModel.attrName ? import_three7.PropertyBinding.sanitizeNodeName(rawModel.attrName) : "",
                    morphName: fbxTree.Objects.Deformer[deformerID].attrName
                  };
                  layerCurveNodes[i2] = node;
                }
                layerCurveNodes[i2][curveNode.attr] = curveNode;
              }
            }
          });
          layersMap.set(parseInt(nodeID), layerCurveNodes);
        }
      }
      return layersMap;
    }
    // parse nodes in FBXTree.Objects.AnimationStack. These are the top level node in the animation
    // hierarchy. Each Stack node will be used to create a AnimationClip
    parseAnimStacks(layersMap) {
      const rawStacks = fbxTree.Objects.AnimationStack;
      const rawClips = {};
      for (const nodeID in rawStacks) {
        const children = connections.get(parseInt(nodeID)).children;
        if (children.length > 1) {
          console.warn("THREE.FBXLoader: Encountered an animation stack with multiple layers, this is currently not supported. Ignoring subsequent layers.");
        }
        const layer = layersMap.get(children[0].ID);
        rawClips[nodeID] = {
          name: rawStacks[nodeID].attrName,
          layer
        };
      }
      return rawClips;
    }
    addClip(rawClip) {
      let tracks = [];
      const scope = this;
      rawClip.layer.forEach(function(rawTracks) {
        tracks = tracks.concat(scope.generateTracks(rawTracks));
      });
      return new import_three7.AnimationClip(rawClip.name, -1, tracks);
    }
    generateTracks(rawTracks) {
      const tracks = [];
      let initialPosition = new import_three7.Vector3();
      let initialScale = new import_three7.Vector3();
      if (rawTracks.transform) rawTracks.transform.decompose(initialPosition, new import_three7.Quaternion(), initialScale);
      initialPosition = initialPosition.toArray();
      initialScale = initialScale.toArray();
      if (rawTracks.T !== void 0 && Object.keys(rawTracks.T.curves).length > 0) {
        const positionTrack = this.generateVectorTrack(rawTracks.modelName, rawTracks.T.curves, initialPosition, "position");
        if (positionTrack !== void 0) tracks.push(positionTrack);
      }
      if (rawTracks.R !== void 0 && Object.keys(rawTracks.R.curves).length > 0) {
        const rotationTrack = this.generateRotationTrack(rawTracks.modelName, rawTracks.R.curves, rawTracks.preRotation, rawTracks.postRotation, rawTracks.eulerOrder);
        if (rotationTrack !== void 0) tracks.push(rotationTrack);
      }
      if (rawTracks.S !== void 0 && Object.keys(rawTracks.S.curves).length > 0) {
        const scaleTrack = this.generateVectorTrack(rawTracks.modelName, rawTracks.S.curves, initialScale, "scale");
        if (scaleTrack !== void 0) tracks.push(scaleTrack);
      }
      if (rawTracks.DeformPercent !== void 0) {
        const morphTrack = this.generateMorphTrack(rawTracks);
        if (morphTrack !== void 0) tracks.push(morphTrack);
      }
      return tracks;
    }
    generateVectorTrack(modelName, curves, initialValue, type) {
      const times = this.getTimesForAllAxes(curves);
      const values = this.getKeyframeTrackValues(times, curves, initialValue);
      return new import_three7.VectorKeyframeTrack(modelName + "." + type, times, values);
    }
    generateRotationTrack(modelName, curves, preRotation, postRotation, eulerOrder) {
      let times;
      let values;
      if (curves.x !== void 0 && curves.y !== void 0 && curves.z !== void 0) {
        const result = this.interpolateRotations(curves.x, curves.y, curves.z, eulerOrder);
        times = result[0];
        values = result[1];
      }
      if (preRotation !== void 0) {
        preRotation = preRotation.map(import_three7.MathUtils.degToRad);
        preRotation.push(eulerOrder);
        preRotation = new import_three7.Euler().fromArray(preRotation);
        preRotation = new import_three7.Quaternion().setFromEuler(preRotation);
      }
      if (postRotation !== void 0) {
        postRotation = postRotation.map(import_three7.MathUtils.degToRad);
        postRotation.push(eulerOrder);
        postRotation = new import_three7.Euler().fromArray(postRotation);
        postRotation = new import_three7.Quaternion().setFromEuler(postRotation).invert();
      }
      const quaternion = new import_three7.Quaternion();
      const euler = new import_three7.Euler();
      const quaternionValues = [];
      if (!values || !times) return new import_three7.QuaternionKeyframeTrack(modelName + ".quaternion", [], []);
      for (let i2 = 0; i2 < values.length; i2 += 3) {
        euler.set(values[i2], values[i2 + 1], values[i2 + 2], eulerOrder);
        quaternion.setFromEuler(euler);
        if (preRotation !== void 0) quaternion.premultiply(preRotation);
        if (postRotation !== void 0) quaternion.multiply(postRotation);
        if (i2 > 2) {
          const prevQuat = new import_three7.Quaternion().fromArray(
            quaternionValues,
            (i2 - 3) / 3 * 4
          );
          if (prevQuat.dot(quaternion) < 0) {
            quaternion.set(-quaternion.x, -quaternion.y, -quaternion.z, -quaternion.w);
          }
        }
        quaternion.toArray(quaternionValues, i2 / 3 * 4);
      }
      return new import_three7.QuaternionKeyframeTrack(modelName + ".quaternion", times, quaternionValues);
    }
    generateMorphTrack(rawTracks) {
      const curves = rawTracks.DeformPercent.curves.morph;
      const values = curves.values.map(function(val) {
        return val / 100;
      });
      const morphNum = sceneGraph.getObjectByName(rawTracks.modelName).morphTargetDictionary[rawTracks.morphName];
      return new import_three7.NumberKeyframeTrack(rawTracks.modelName + ".morphTargetInfluences[" + morphNum + "]", curves.times, values);
    }
    // For all animated objects, times are defined separately for each axis
    // Here we'll combine the times into one sorted array without duplicates
    getTimesForAllAxes(curves) {
      let times = [];
      if (curves.x !== void 0) times = times.concat(curves.x.times);
      if (curves.y !== void 0) times = times.concat(curves.y.times);
      if (curves.z !== void 0) times = times.concat(curves.z.times);
      times = times.sort(function(a, b) {
        return a - b;
      });
      if (times.length > 1) {
        let targetIndex = 1;
        let lastValue = times[0];
        for (let i2 = 1; i2 < times.length; i2++) {
          const currentValue = times[i2];
          if (currentValue !== lastValue) {
            times[targetIndex] = currentValue;
            lastValue = currentValue;
            targetIndex++;
          }
        }
        times = times.slice(0, targetIndex);
      }
      return times;
    }
    getKeyframeTrackValues(times, curves, initialValue) {
      const prevValue = initialValue;
      const values = [];
      let xIndex = -1;
      let yIndex = -1;
      let zIndex = -1;
      times.forEach(function(time) {
        if (curves.x) xIndex = curves.x.times.indexOf(time);
        if (curves.y) yIndex = curves.y.times.indexOf(time);
        if (curves.z) zIndex = curves.z.times.indexOf(time);
        if (xIndex !== -1) {
          const xValue = curves.x.values[xIndex];
          values.push(xValue);
          prevValue[0] = xValue;
        } else {
          values.push(prevValue[0]);
        }
        if (yIndex !== -1) {
          const yValue = curves.y.values[yIndex];
          values.push(yValue);
          prevValue[1] = yValue;
        } else {
          values.push(prevValue[1]);
        }
        if (zIndex !== -1) {
          const zValue = curves.z.values[zIndex];
          values.push(zValue);
          prevValue[2] = zValue;
        } else {
          values.push(prevValue[2]);
        }
      });
      return values;
    }
    // Rotations are defined as Euler angles which can have values  of any size
    // These will be converted to quaternions which don't support values greater than
    // PI, so we'll interpolate large rotations
    interpolateRotations(curvex, curvey, curvez, eulerOrder) {
      const times = [];
      const values = [];
      times.push(curvex.times[0]);
      values.push(import_three7.MathUtils.degToRad(curvex.values[0]));
      values.push(import_three7.MathUtils.degToRad(curvey.values[0]));
      values.push(import_three7.MathUtils.degToRad(curvez.values[0]));
      for (let i2 = 1; i2 < curvex.values.length; i2++) {
        const initialValue = [
          curvex.values[i2 - 1],
          curvey.values[i2 - 1],
          curvez.values[i2 - 1]
        ];
        if (isNaN(initialValue[0]) || isNaN(initialValue[1]) || isNaN(initialValue[2])) {
          continue;
        }
        const initialValueRad = initialValue.map(import_three7.MathUtils.degToRad);
        const currentValue = [
          curvex.values[i2],
          curvey.values[i2],
          curvez.values[i2]
        ];
        if (isNaN(currentValue[0]) || isNaN(currentValue[1]) || isNaN(currentValue[2])) {
          continue;
        }
        const currentValueRad = currentValue.map(import_three7.MathUtils.degToRad);
        const valuesSpan = [
          currentValue[0] - initialValue[0],
          currentValue[1] - initialValue[1],
          currentValue[2] - initialValue[2]
        ];
        const absoluteSpan = [
          Math.abs(valuesSpan[0]),
          Math.abs(valuesSpan[1]),
          Math.abs(valuesSpan[2])
        ];
        if (absoluteSpan[0] >= 180 || absoluteSpan[1] >= 180 || absoluteSpan[2] >= 180) {
          const maxAbsSpan = Math.max(...absoluteSpan);
          const numSubIntervals = maxAbsSpan / 180;
          const E1 = new import_three7.Euler(...initialValueRad, eulerOrder);
          const E2 = new import_three7.Euler(...currentValueRad, eulerOrder);
          const Q1 = new import_three7.Quaternion().setFromEuler(E1);
          const Q2 = new import_three7.Quaternion().setFromEuler(E2);
          if (Q1.dot(Q2)) {
            Q2.set(-Q2.x, -Q2.y, -Q2.z, -Q2.w);
          }
          const initialTime = curvex.times[i2 - 1];
          const timeSpan = curvex.times[i2] - initialTime;
          const Q = new import_three7.Quaternion();
          const E = new import_three7.Euler();
          for (let t = 0; t < 1; t += 1 / numSubIntervals) {
            Q.copy(Q1.clone().slerp(Q2.clone(), t));
            times.push(initialTime + t * timeSpan);
            E.setFromQuaternion(Q, eulerOrder);
            values.push(E.x);
            values.push(E.y);
            values.push(E.z);
          }
        } else {
          times.push(curvex.times[i2]);
          values.push(import_three7.MathUtils.degToRad(curvex.values[i2]));
          values.push(import_three7.MathUtils.degToRad(curvey.values[i2]));
          values.push(import_three7.MathUtils.degToRad(curvez.values[i2]));
        }
      }
      return [times, values];
    }
  };
  var TextParser = class {
    getPrevNode() {
      return this.nodeStack[this.currentIndent - 2];
    }
    getCurrentNode() {
      return this.nodeStack[this.currentIndent - 1];
    }
    getCurrentProp() {
      return this.currentProp;
    }
    pushStack(node) {
      this.nodeStack.push(node);
      this.currentIndent += 1;
    }
    popStack() {
      this.nodeStack.pop();
      this.currentIndent -= 1;
    }
    setCurrentProp(val, name) {
      this.currentProp = val;
      this.currentPropName = name;
    }
    parse(text) {
      this.currentIndent = 0;
      this.allNodes = new FBXTree();
      this.nodeStack = [];
      this.currentProp = [];
      this.currentPropName = "";
      const scope = this;
      const split = text.split(/[\r\n]+/);
      split.forEach(function(line, i2) {
        const matchComment = line.match(/^[\s\t]*;/);
        const matchEmpty = line.match(/^[\s\t]*$/);
        if (matchComment || matchEmpty) return;
        const matchBeginning = line.match("^\\t{" + scope.currentIndent + "}(\\w+):(.*){", "");
        const matchProperty = line.match("^\\t{" + scope.currentIndent + "}(\\w+):[\\s\\t\\r\\n](.*)");
        const matchEnd = line.match("^\\t{" + (scope.currentIndent - 1) + "}}");
        if (matchBeginning) {
          scope.parseNodeBegin(line, matchBeginning);
        } else if (matchProperty) {
          scope.parseNodeProperty(line, matchProperty, split[++i2]);
        } else if (matchEnd) {
          scope.popStack();
        } else if (line.match(/^[^\s\t}]/)) {
          scope.parseNodePropertyContinued(line);
        }
      });
      return this.allNodes;
    }
    parseNodeBegin(line, property) {
      const nodeName = property[1].trim().replace(/^"/, "").replace(/"$/, "");
      const nodeAttrs = property[2].split(",").map(function(attr) {
        return attr.trim().replace(/^"/, "").replace(/"$/, "");
      });
      const node = { name: nodeName };
      const attrs = this.parseNodeAttr(nodeAttrs);
      const currentNode = this.getCurrentNode();
      if (this.currentIndent === 0) {
        this.allNodes.add(nodeName, node);
      } else {
        if (nodeName in currentNode) {
          if (nodeName === "PoseNode") {
            currentNode.PoseNode.push(node);
          } else if (currentNode[nodeName].id !== void 0) {
            currentNode[nodeName] = {};
            currentNode[nodeName][currentNode[nodeName].id] = currentNode[nodeName];
          }
          if (attrs.id !== "") currentNode[nodeName][attrs.id] = node;
        } else if (typeof attrs.id === "number") {
          currentNode[nodeName] = {};
          currentNode[nodeName][attrs.id] = node;
        } else if (nodeName !== "Properties70") {
          if (nodeName === "PoseNode") currentNode[nodeName] = [node];
          else currentNode[nodeName] = node;
        }
      }
      if (typeof attrs.id === "number") node.id = attrs.id;
      if (attrs.name !== "") node.attrName = attrs.name;
      if (attrs.type !== "") node.attrType = attrs.type;
      this.pushStack(node);
    }
    parseNodeAttr(attrs) {
      let id = attrs[0];
      if (attrs[0] !== "") {
        id = parseInt(attrs[0]);
        if (isNaN(id)) {
          id = attrs[0];
        }
      }
      let name = "", type = "";
      if (attrs.length > 1) {
        name = attrs[1].replace(/^(\w+)::/, "");
        type = attrs[2];
      }
      return { id, name, type };
    }
    parseNodeProperty(line, property, contentLine) {
      let propName = property[1].replace(/^"/, "").replace(/"$/, "").trim();
      let propValue = property[2].replace(/^"/, "").replace(/"$/, "").trim();
      if (propName === "Content" && propValue === ",") {
        propValue = contentLine.replace(/"/g, "").replace(/,$/, "").trim();
      }
      const currentNode = this.getCurrentNode();
      const parentName = currentNode.name;
      if (parentName === "Properties70") {
        this.parseNodeSpecialProperty(line, propName, propValue);
        return;
      }
      if (propName === "C") {
        const connProps = propValue.split(",").slice(1);
        const from = parseInt(connProps[0]);
        const to = parseInt(connProps[1]);
        let rest = propValue.split(",").slice(3);
        rest = rest.map(function(elem) {
          return elem.trim().replace(/^"/, "");
        });
        propName = "connections";
        propValue = [from, to];
        append(propValue, rest);
        if (currentNode[propName] === void 0) {
          currentNode[propName] = [];
        }
      }
      if (propName === "Node") currentNode.id = propValue;
      if (propName in currentNode && Array.isArray(currentNode[propName])) {
        currentNode[propName].push(propValue);
      } else {
        if (propName !== "a") currentNode[propName] = propValue;
        else currentNode.a = propValue;
      }
      this.setCurrentProp(currentNode, propName);
      if (propName === "a" && propValue.slice(-1) !== ",") {
        currentNode.a = parseNumberArray(propValue);
      }
    }
    parseNodePropertyContinued(line) {
      const currentNode = this.getCurrentNode();
      currentNode.a += line;
      if (line.slice(-1) !== ",") {
        currentNode.a = parseNumberArray(currentNode.a);
      }
    }
    // parse "Property70"
    parseNodeSpecialProperty(line, propName, propValue) {
      const props = propValue.split('",').map(function(prop) {
        return prop.trim().replace(/^\"/, "").replace(/\s/, "_");
      });
      const innerPropName = props[0];
      const innerPropType1 = props[1];
      const innerPropType2 = props[2];
      const innerPropFlag = props[3];
      let innerPropValue = props[4];
      switch (innerPropType1) {
        case "int":
        case "enum":
        case "bool":
        case "ULongLong":
        case "double":
        case "Number":
        case "FieldOfView":
          innerPropValue = parseFloat(innerPropValue);
          break;
        case "Color":
        case "ColorRGB":
        case "Vector3D":
        case "Lcl_Translation":
        case "Lcl_Rotation":
        case "Lcl_Scaling":
          innerPropValue = parseNumberArray(innerPropValue);
          break;
      }
      this.getPrevNode()[innerPropName] = {
        "type": innerPropType1,
        "type2": innerPropType2,
        "flag": innerPropFlag,
        "value": innerPropValue
      };
      this.setCurrentProp(this.getPrevNode(), innerPropName);
    }
  };
  var BinaryParser = class {
    parse(buffer) {
      const reader = new BinaryReader(buffer);
      reader.skip(23);
      const version = reader.getUint32();
      if (version < 6400) {
        throw new Error("THREE.FBXLoader: FBX version not supported, FileVersion: " + version);
      }
      const allNodes = new FBXTree();
      while (!this.endOfContent(reader)) {
        const node = this.parseNode(reader, version);
        if (node !== null) allNodes.add(node.name, node);
      }
      return allNodes;
    }
    // Check if reader has reached the end of content.
    endOfContent(reader) {
      if (reader.size() % 16 === 0) {
        return (reader.getOffset() + 160 + 16 & ~15) >= reader.size();
      } else {
        return reader.getOffset() + 160 + 16 >= reader.size();
      }
    }
    // recursively parse nodes until the end of the file is reached
    parseNode(reader, version) {
      const node = {};
      const endOffset = version >= 7500 ? reader.getUint64() : reader.getUint32();
      const numProperties = version >= 7500 ? reader.getUint64() : reader.getUint32();
      version >= 7500 ? reader.getUint64() : reader.getUint32();
      const nameLen = reader.getUint8();
      const name = reader.getString(nameLen);
      if (endOffset === 0) return null;
      const propertyList = [];
      for (let i2 = 0; i2 < numProperties; i2++) {
        propertyList.push(this.parseProperty(reader));
      }
      const id = propertyList.length > 0 ? propertyList[0] : "";
      const attrName = propertyList.length > 1 ? propertyList[1] : "";
      const attrType = propertyList.length > 2 ? propertyList[2] : "";
      node.singleProperty = numProperties === 1 && reader.getOffset() === endOffset ? true : false;
      while (endOffset > reader.getOffset()) {
        const subNode = this.parseNode(reader, version);
        if (subNode !== null) this.parseSubNode(name, node, subNode);
      }
      node.propertyList = propertyList;
      if (typeof id === "number") node.id = id;
      if (attrName !== "") node.attrName = attrName;
      if (attrType !== "") node.attrType = attrType;
      if (name !== "") node.name = name;
      return node;
    }
    parseSubNode(name, node, subNode) {
      if (subNode.singleProperty === true) {
        const value = subNode.propertyList[0];
        if (Array.isArray(value)) {
          node[subNode.name] = subNode;
          subNode.a = value;
        } else {
          node[subNode.name] = value;
        }
      } else if (name === "Connections" && subNode.name === "C") {
        const array = [];
        subNode.propertyList.forEach(function(property, i2) {
          if (i2 !== 0) array.push(property);
        });
        if (node.connections === void 0) {
          node.connections = [];
        }
        node.connections.push(array);
      } else if (subNode.name === "Properties70") {
        const keys = Object.keys(subNode);
        keys.forEach(function(key) {
          node[key] = subNode[key];
        });
      } else if (name === "Properties70" && subNode.name === "P") {
        let innerPropName = subNode.propertyList[0];
        let innerPropType1 = subNode.propertyList[1];
        const innerPropType2 = subNode.propertyList[2];
        const innerPropFlag = subNode.propertyList[3];
        let innerPropValue;
        if (innerPropName.indexOf("Lcl ") === 0) innerPropName = innerPropName.replace("Lcl ", "Lcl_");
        if (innerPropType1.indexOf("Lcl ") === 0) innerPropType1 = innerPropType1.replace("Lcl ", "Lcl_");
        if (innerPropType1 === "Color" || innerPropType1 === "ColorRGB" || innerPropType1 === "Vector" || innerPropType1 === "Vector3D" || innerPropType1.indexOf("Lcl_") === 0) {
          innerPropValue = [
            subNode.propertyList[4],
            subNode.propertyList[5],
            subNode.propertyList[6]
          ];
        } else {
          innerPropValue = subNode.propertyList[4];
        }
        node[innerPropName] = {
          "type": innerPropType1,
          "type2": innerPropType2,
          "flag": innerPropFlag,
          "value": innerPropValue
        };
      } else if (node[subNode.name] === void 0) {
        if (typeof subNode.id === "number") {
          node[subNode.name] = {};
          node[subNode.name][subNode.id] = subNode;
        } else {
          node[subNode.name] = subNode;
        }
      } else {
        if (subNode.name === "PoseNode") {
          if (!Array.isArray(node[subNode.name])) {
            node[subNode.name] = [node[subNode.name]];
          }
          node[subNode.name].push(subNode);
        } else if (node[subNode.name][subNode.id] === void 0) {
          node[subNode.name][subNode.id] = subNode;
        }
      }
    }
    parseProperty(reader) {
      const type = reader.getString(1);
      let length;
      switch (type) {
        case "C":
          return reader.getBoolean();
        case "D":
          return reader.getFloat64();
        case "F":
          return reader.getFloat32();
        case "I":
          return reader.getInt32();
        case "L":
          return reader.getInt64();
        case "R":
          length = reader.getUint32();
          return reader.getArrayBuffer(length);
        case "S":
          length = reader.getUint32();
          return reader.getString(length);
        case "Y":
          return reader.getInt16();
        case "b":
        case "c":
        case "d":
        case "f":
        case "i":
        case "l":
          const arrayLength = reader.getUint32();
          const encoding = reader.getUint32();
          const compressedLength = reader.getUint32();
          if (encoding === 0) {
            switch (type) {
              case "b":
              case "c":
                return reader.getBooleanArray(arrayLength);
              case "d":
                return reader.getFloat64Array(arrayLength);
              case "f":
                return reader.getFloat32Array(arrayLength);
              case "i":
                return reader.getInt32Array(arrayLength);
              case "l":
                return reader.getInt64Array(arrayLength);
            }
          }
          const data = unzlibSync(new Uint8Array(reader.getArrayBuffer(compressedLength)));
          const reader2 = new BinaryReader(data.buffer);
          switch (type) {
            case "b":
            case "c":
              return reader2.getBooleanArray(arrayLength);
            case "d":
              return reader2.getFloat64Array(arrayLength);
            case "f":
              return reader2.getFloat32Array(arrayLength);
            case "i":
              return reader2.getInt32Array(arrayLength);
            case "l":
              return reader2.getInt64Array(arrayLength);
          }
          break;
        // cannot happen but is required by the DeepScan
        default:
          throw new Error("THREE.FBXLoader: Unknown property type " + type);
      }
    }
  };
  var BinaryReader = class {
    constructor(buffer, littleEndian) {
      this.dv = new DataView(buffer);
      this.offset = 0;
      this.littleEndian = littleEndian !== void 0 ? littleEndian : true;
      this._textDecoder = new TextDecoder();
    }
    getOffset() {
      return this.offset;
    }
    size() {
      return this.dv.buffer.byteLength;
    }
    skip(length) {
      this.offset += length;
    }
    // seems like true/false representation depends on exporter.
    // true: 1 or 'Y'(=0x59), false: 0 or 'T'(=0x54)
    // then sees LSB.
    getBoolean() {
      return (this.getUint8() & 1) === 1;
    }
    getBooleanArray(size) {
      const a = [];
      for (let i2 = 0; i2 < size; i2++) {
        a.push(this.getBoolean());
      }
      return a;
    }
    getUint8() {
      const value = this.dv.getUint8(this.offset);
      this.offset += 1;
      return value;
    }
    getInt16() {
      const value = this.dv.getInt16(this.offset, this.littleEndian);
      this.offset += 2;
      return value;
    }
    getInt32() {
      const value = this.dv.getInt32(this.offset, this.littleEndian);
      this.offset += 4;
      return value;
    }
    getInt32Array(size) {
      const a = [];
      for (let i2 = 0; i2 < size; i2++) {
        a.push(this.getInt32());
      }
      return a;
    }
    getUint32() {
      const value = this.dv.getUint32(this.offset, this.littleEndian);
      this.offset += 4;
      return value;
    }
    // JavaScript doesn't support 64-bit integer so calculate this here
    // 1 << 32 will return 1 so using multiply operation instead here.
    // There's a possibility that this method returns wrong value if the value
    // is out of the range between Number.MAX_SAFE_INTEGER and Number.MIN_SAFE_INTEGER.
    // TODO: safely handle 64-bit integer
    getInt64() {
      let low, high;
      if (this.littleEndian) {
        low = this.getUint32();
        high = this.getUint32();
      } else {
        high = this.getUint32();
        low = this.getUint32();
      }
      if (high & 2147483648) {
        high = ~high & 4294967295;
        low = ~low & 4294967295;
        if (low === 4294967295) high = high + 1 & 4294967295;
        low = low + 1 & 4294967295;
        return -(high * 4294967296 + low);
      }
      return high * 4294967296 + low;
    }
    getInt64Array(size) {
      const a = [];
      for (let i2 = 0; i2 < size; i2++) {
        a.push(this.getInt64());
      }
      return a;
    }
    // Note: see getInt64() comment
    getUint64() {
      let low, high;
      if (this.littleEndian) {
        low = this.getUint32();
        high = this.getUint32();
      } else {
        high = this.getUint32();
        low = this.getUint32();
      }
      return high * 4294967296 + low;
    }
    getFloat32() {
      const value = this.dv.getFloat32(this.offset, this.littleEndian);
      this.offset += 4;
      return value;
    }
    getFloat32Array(size) {
      const a = [];
      for (let i2 = 0; i2 < size; i2++) {
        a.push(this.getFloat32());
      }
      return a;
    }
    getFloat64() {
      const value = this.dv.getFloat64(this.offset, this.littleEndian);
      this.offset += 8;
      return value;
    }
    getFloat64Array(size) {
      const a = [];
      for (let i2 = 0; i2 < size; i2++) {
        a.push(this.getFloat64());
      }
      return a;
    }
    getArrayBuffer(size) {
      const value = this.dv.buffer.slice(this.offset, this.offset + size);
      this.offset += size;
      return value;
    }
    getString(size) {
      const start = this.offset;
      let a = new Uint8Array(this.dv.buffer, start, size);
      this.skip(size);
      const nullByte = a.indexOf(0);
      if (nullByte >= 0) a = new Uint8Array(this.dv.buffer, start, nullByte);
      return this._textDecoder.decode(a);
    }
  };
  var FBXTree = class {
    add(key, val) {
      this[key] = val;
    }
  };
  function isFbxFormatBinary(buffer) {
    const CORRECT = "Kaydara FBX Binary  \0";
    return buffer.byteLength >= CORRECT.length && CORRECT === convertArrayBufferToString(buffer, 0, CORRECT.length);
  }
  function isFbxFormatASCII(text) {
    const CORRECT = ["K", "a", "y", "d", "a", "r", "a", "\\", "F", "B", "X", "\\", "B", "i", "n", "a", "r", "y", "\\", "\\"];
    let cursor = 0;
    function read(offset) {
      const result = text[offset - 1];
      text = text.slice(cursor + offset);
      cursor++;
      return result;
    }
    for (let i2 = 0; i2 < CORRECT.length; ++i2) {
      const num = read(1);
      if (num === CORRECT[i2]) {
        return false;
      }
    }
    return true;
  }
  function getFbxVersion(text) {
    const versionRegExp = /FBXVersion: (\d+)/;
    const match = text.match(versionRegExp);
    if (match) {
      const version = parseInt(match[1]);
      return version;
    }
    throw new Error("THREE.FBXLoader: Cannot find the version number for the file given.");
  }
  function convertFBXTimeToSeconds(time) {
    return time / 46186158e3;
  }
  var dataArray = [];
  function getData(polygonVertexIndex, polygonIndex, vertexIndex, infoObject) {
    let index;
    switch (infoObject.mappingType) {
      case "ByPolygonVertex":
        index = polygonVertexIndex;
        break;
      case "ByPolygon":
        index = polygonIndex;
        break;
      case "ByVertice":
        index = vertexIndex;
        break;
      case "AllSame":
        index = infoObject.indices[0];
        break;
      default:
        console.warn("THREE.FBXLoader: unknown attribute mapping type " + infoObject.mappingType);
    }
    if (infoObject.referenceType === "IndexToDirect") index = infoObject.indices[index];
    const from = index * infoObject.dataSize;
    const to = from + infoObject.dataSize;
    return slice(dataArray, infoObject.buffer, from, to);
  }
  var tempEuler = new import_three7.Euler();
  var tempVec = new import_three7.Vector3();
  function generateTransform(transformData) {
    const lTranslationM = new import_three7.Matrix4();
    const lPreRotationM = new import_three7.Matrix4();
    const lRotationM = new import_three7.Matrix4();
    const lPostRotationM = new import_three7.Matrix4();
    const lScalingM = new import_three7.Matrix4();
    const lScalingPivotM = new import_three7.Matrix4();
    const lScalingOffsetM = new import_three7.Matrix4();
    const lRotationOffsetM = new import_three7.Matrix4();
    const lRotationPivotM = new import_three7.Matrix4();
    const lParentGX = new import_three7.Matrix4();
    const lParentLX = new import_three7.Matrix4();
    const lGlobalT = new import_three7.Matrix4();
    const inheritType = transformData.inheritType ? transformData.inheritType : 0;
    if (transformData.translation) lTranslationM.setPosition(tempVec.fromArray(transformData.translation));
    if (transformData.preRotation) {
      const array = transformData.preRotation.map(import_three7.MathUtils.degToRad);
      array.push(transformData.eulerOrder || import_three7.Euler.DEFAULT_ORDER);
      lPreRotationM.makeRotationFromEuler(tempEuler.fromArray(array));
    }
    if (transformData.rotation) {
      const array = transformData.rotation.map(import_three7.MathUtils.degToRad);
      array.push(transformData.eulerOrder || import_three7.Euler.DEFAULT_ORDER);
      lRotationM.makeRotationFromEuler(tempEuler.fromArray(array));
    }
    if (transformData.postRotation) {
      const array = transformData.postRotation.map(import_three7.MathUtils.degToRad);
      array.push(transformData.eulerOrder || import_three7.Euler.DEFAULT_ORDER);
      lPostRotationM.makeRotationFromEuler(tempEuler.fromArray(array));
      lPostRotationM.invert();
    }
    if (transformData.scale) lScalingM.scale(tempVec.fromArray(transformData.scale));
    if (transformData.scalingOffset) lScalingOffsetM.setPosition(tempVec.fromArray(transformData.scalingOffset));
    if (transformData.scalingPivot) lScalingPivotM.setPosition(tempVec.fromArray(transformData.scalingPivot));
    if (transformData.rotationOffset) lRotationOffsetM.setPosition(tempVec.fromArray(transformData.rotationOffset));
    if (transformData.rotationPivot) lRotationPivotM.setPosition(tempVec.fromArray(transformData.rotationPivot));
    if (transformData.parentMatrixWorld) {
      lParentLX.copy(transformData.parentMatrix);
      lParentGX.copy(transformData.parentMatrixWorld);
    }
    const lLRM = lPreRotationM.clone().multiply(lRotationM).multiply(lPostRotationM);
    const lParentGRM = new import_three7.Matrix4();
    lParentGRM.extractRotation(lParentGX);
    const lParentTM = new import_three7.Matrix4();
    lParentTM.copyPosition(lParentGX);
    const lParentGRSM = lParentTM.clone().invert().multiply(lParentGX);
    const lParentGSM = lParentGRM.clone().invert().multiply(lParentGRSM);
    const lLSM = lScalingM;
    const lGlobalRS = new import_three7.Matrix4();
    if (inheritType === 0) {
      lGlobalRS.copy(lParentGRM).multiply(lLRM).multiply(lParentGSM).multiply(lLSM);
    } else if (inheritType === 1) {
      lGlobalRS.copy(lParentGRM).multiply(lParentGSM).multiply(lLRM).multiply(lLSM);
    } else {
      const lParentLSM = new import_three7.Matrix4().scale(new import_three7.Vector3().setFromMatrixScale(lParentLX));
      const lParentLSM_inv = lParentLSM.clone().invert();
      const lParentGSM_noLocal = lParentGSM.clone().multiply(lParentLSM_inv);
      lGlobalRS.copy(lParentGRM).multiply(lLRM).multiply(lParentGSM_noLocal).multiply(lLSM);
    }
    const lRotationPivotM_inv = lRotationPivotM.clone().invert();
    const lScalingPivotM_inv = lScalingPivotM.clone().invert();
    let lTransform = lTranslationM.clone().multiply(lRotationOffsetM).multiply(lRotationPivotM).multiply(lPreRotationM).multiply(lRotationM).multiply(lPostRotationM).multiply(lRotationPivotM_inv).multiply(lScalingOffsetM).multiply(lScalingPivotM).multiply(lScalingM).multiply(lScalingPivotM_inv);
    const lLocalTWithAllPivotAndOffsetInfo = new import_three7.Matrix4().copyPosition(lTransform);
    const lGlobalTranslation = lParentGX.clone().multiply(lLocalTWithAllPivotAndOffsetInfo);
    lGlobalT.copyPosition(lGlobalTranslation);
    lTransform = lGlobalT.clone().multiply(lGlobalRS);
    lTransform.premultiply(lParentGX.invert());
    return lTransform;
  }
  function getEulerOrder(order) {
    order = order || 0;
    const enums = [
      "ZYX",
      // -> XYZ extrinsic
      "YZX",
      // -> XZY extrinsic
      "XZY",
      // -> YZX extrinsic
      "ZXY",
      // -> YXZ extrinsic
      "YXZ",
      // -> ZXY extrinsic
      "XYZ"
      // -> ZYX extrinsic
      //'SphericXYZ', // not possible to support
    ];
    if (order === 6) {
      console.warn("THREE.FBXLoader: unsupported Euler Order: Spherical XYZ. Animations and rotations may be incorrect.");
      return enums[0];
    }
    return enums[order];
  }
  function parseNumberArray(value) {
    const array = value.split(",").map(function(val) {
      return parseFloat(val);
    });
    return array;
  }
  function convertArrayBufferToString(buffer, from, to) {
    if (from === void 0) from = 0;
    if (to === void 0) to = buffer.byteLength;
    return new TextDecoder().decode(new Uint8Array(buffer, from, to));
  }
  function append(a, b) {
    for (let i2 = 0, j = a.length, l = b.length; i2 < l; i2++, j++) {
      a[j] = b[i2];
    }
  }
  function slice(a, b, from, to) {
    for (let i2 = from, j = 0; i2 < to; i2++, j++) {
      a[j] = b[i2];
    }
    return a;
  }

  // vendor/src.js
  window.GLTFLoader = GLTFLoader;
  window.SkeletonUtils = SkeletonUtils_exports;
  window.BVHLoader = BVHLoader;
  window.BufferGeometryUtils = BufferGeometryUtils_exports;
  window.FBXLoader = FBXLoader;
})();
/*! Bundled license information:

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.6.9
  *)
*/
