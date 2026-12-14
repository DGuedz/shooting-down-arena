import bpy,json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
data=json.loads((r/'assets/lobby-human.json').read_text())
positions=[tuple(data['positions'][i:i+3]) for i in range(0,len(data['positions']),3)]
colors=[(.30,.14,.08,1),(.018,.018,.024,1),(.008,.009,.012,1)]
for k,(name,indices) in enumerate(data['groups'].items()):
 if k==2:continue
 faces=[]
 for i in range(0,len(indices),3):
  f=indices[i:i+3];x=sum(positions[j][0] for j in f)/3;y=sum(positions[j][1] for j in f)/3
  if k==1 and abs(x)<.29 and y<1.49:continue
  faces.append(f)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x,-z,y) for x,y,z in positions],[],faces);mesh.update()
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
 mat=bpy.data.materials.new(name);mat.diffuse_color=colors[k];mat.use_nodes=True
 mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=colors[k]
 mat.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.85
 obj.data.materials.append(mat)
 for poly in mesh.polygons:poly.use_smooth=True
bpy.ops.export_scene.gltf(filepath=str(r/'assets/lobby-human.glb'),export_format='GLB',export_yup=True)
