import { Color, MeshBasicMaterial, MeshPhysicalMaterial, type Texture } from 'three'
import { blobTexture } from './place'

/** Deep navy, glossy like glazed ceramic: the letters. */
export const inkMaterial = () => new MeshPhysicalMaterial({ color: '#0f1952', roughness: 0.27, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.05, emissive: new Color('#2d55f5'), emissiveIntensity: 0 })

/** Clear glass. On weaker devices it is faked with transparency instead of real refraction. */
export function glassMaterial(high: boolean) {
  return high
    ? new MeshPhysicalMaterial({ transmission: 1, thickness: 0.22, roughness: 0.14, ior: 1.3, color: '#ffffff', attenuationColor: '#c4d6ff', attenuationDistance: 0.9, iridescence: 0.45, iridescenceIOR: 1.28, iridescenceThicknessRange: [140, 460], clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, envMapIntensity: 1.5 })
    : fakeGlass()
}

/** Glass without refraction, for phones: see-through in the middle, a bright solid rim at the edges, so it still reads on a light page. */
function fakeGlass() {
  const m = new MeshPhysicalMaterial({ color: '#aec3ff', roughness: 0.08, transparent: true, opacity: 0.5, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.6, iridescenceIOR: 1.3, envMapIntensity: 1.9, depthWrite: false })
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float rimF = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.0);
      outgoingLight = mix(outgoingLight, vec3(1.0), rimF * 0.6);
      diffuseColor.a = mix(diffuseColor.a, 0.96, rimF);
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'fake-glass'
  return m
}

/** Soft pastel plastic, like a good keycap. */
export const plastic = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.5, sheenRoughness: 0.55, sheenColor: new Color('#ffffff'), envMapIntensity: 0.95, emissive: new Color(color), emissiveIntensity: 0 })

export const whiteGloss = () => new MeshPhysicalMaterial({ color: '#f6f7fd', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 1 })
export const darkGloss = () => new MeshPhysicalMaterial({ color: '#181c30', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.1 })

/** Screens give off their own light: no shading, exact colours. */
export const screenMaterial = (map: Texture, transparent = false) => new MeshBasicMaterial({ map, toneMapped: false, transparent })

/** A soft shadow that floats under an object. */
export const shadowMaterial = (opacity = 0.2, color = '#24357f') => new MeshBasicMaterial({ map: blobTexture(), color, transparent: true, opacity, depthWrite: false, toneMapped: false })
