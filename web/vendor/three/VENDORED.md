# Local Three.js distribution

Three.js r169, MIT. See [LICENSE](LICENSE).

In each add-on below, the single bare import `from 'three';` was changed to
`from '../../three.module.min.js';` so the browser can resolve it from the
same origin without an import map.

- `addons/controls/OrbitControls.js`
- `addons/loaders/GLTFLoader.js`
- `addons/loaders/MMDLoader.js`
- `addons/loaders/TGALoader.js`
- `addons/shaders/MMDToonShader.js`
- `addons/utils/BufferGeometryUtils.js`

`addons/libs/mmdparser.module.js` is unchanged.
