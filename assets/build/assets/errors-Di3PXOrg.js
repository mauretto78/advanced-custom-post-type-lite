const t=(s,e="Unknown error")=>typeof s=="string"?s:s&&s.message&&typeof s.message=="string"?s.message:e,n=s=>(s==null?void 0:s.error)||t(s);export{n as a,t as g};
