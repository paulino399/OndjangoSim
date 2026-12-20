/** Central locale boundary; Portuguese is the only implemented translation in v0.1. */
export const locale='pt-PT';
export const availableLocales=[{id:'pt-PT',label:'Português (Portugal)',supported:true},{id:'fr-FR',label:'Français',supported:false},{id:'en-GB',label:'English',supported:false}];
export const dateFormatter=new Intl.DateTimeFormat(locale,{day:'2-digit',month:'short',year:'numeric'});
export const formatDate=value=>dateFormatter.format(new Date(value));
