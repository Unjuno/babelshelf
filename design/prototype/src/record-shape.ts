/** Narrow object guards shared by boundaries that validate untrusted records. */
export function isPlainRecord(value:unknown):value is Record<string,unknown>{
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null);
}

/** IndexedDB can hold sparse arrays. Iteration checks holes as well as items. */
export function isRecordArray(value:unknown):value is Record<string,unknown>[]{
 if(!Array.isArray(value))return false;
 for(const item of value)if(!isPlainRecord(item))return false;
 return true;
}

/** Require a record to contain exactly the fields in its accepted shape. */
export function hasExactKeys(value:Record<string,unknown>,keys:readonly string[]){
 const actual=Object.keys(value).sort(),expected=[...keys].sort();
 return actual.length===expected.length&&actual.every((key,index)=>key===expected[index]);
}
