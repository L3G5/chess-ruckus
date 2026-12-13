import { studio } from './studio.mjs'

const server=await studio('trial')
try {
  for(const test of ['wardrobe/wardrobe','ru-materials/materials','ru-palms/palms','ru-sleeves/sleeves','atelier-medieval/atelier']){
    await server.ssrLoadModule('/work/'+test+'.test.ts')
  }
}finally{await server.close()}
