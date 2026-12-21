import {direction,validateMapping} from '../simulation/index.js';
import {normalizeAddr,inputAddr,outputAddr} from '../plc/index.js';
export const moduleId='io',implemented=true;
export function mapIO(modules,equipmentId,addr){
 const e=modules.simulation.equipment.find(x=>x.id===equipmentId);
 if(!e)throw Error('Equipamento não encontrado.');
 const address=normalizeAddr(addr),dir=direction(e.type);
 if(dir==='input'&&!inputAddr(address)||dir==='output'&&!outputAddr(address)||!['input','output'].includes(dir))throw Error('Use I0.0 para entradas ou Q0.0 para saídas.');
 const old=modules.io.mappings.filter(m=>m.equipmentId!==equipmentId);
 const mapping={id:crypto.randomUUID(),equipmentId,address};
 const next=[...old,mapping],candidate={...modules,io:{...modules.io,mappings:next}};
 const val=validateMapping(candidate);if(!val.valid)throw Error(val.errors.join(' '));
 modules.io.mappings=next;return mapping;
}
export function removeEquipment(modules,id){modules.simulation.equipment=modules.simulation.equipment.filter(e=>e.id!==id);for(const e of modules.simulation.equipment)if(e.source===id)e.source='';modules.io.mappings=modules.io.mappings.filter(m=>m.equipmentId!==id);}
