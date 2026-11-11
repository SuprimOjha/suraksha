/** Normalize supported Nepal (+977) and India (+91) mobile inputs to E.164. */
export function normalizePhoneNumber(input: string, defaultCountry: 'NP' | 'IN' = 'NP'): string | null {
 const value=input.trim(); if(!value || !/^[+0-9().\\s-]+$/.test(value)) return null;
 const digits=value.replace(/\\D/g,'');
 if(value.startsWith('+')) { if(digits.startsWith('977')&&digits.length===13)return `+${digits}`; if(digits.startsWith('91')&&digits.length===12)return `+${digits}`; return null; }
 const national=digits.replace(/^0+/,'');
 if(defaultCountry==='NP'&&national.length===10&&/^9[0-9]{9}$/.test(national))return `+977${national}`;
 if(defaultCountry==='IN'&&national.length===10&&/^[6-9][0-9]{9}$/.test(national))return `+91${national}`;
 return null;
}
