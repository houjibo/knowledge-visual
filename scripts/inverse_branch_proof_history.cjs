const assert=require('node:assert/strict');
// Remove only the three explicitly marked additions to recover the dated page.
function previousPage(raw){
  let source=raw.toString('utf8');
  for(const name of ['style','scripts']){
    const start='    <!-- BEGIN inverse branch proof '+name+' -->\n';
    const end='    <!-- END inverse branch proof '+name+' -->\n';
    const a=source.indexOf(start),b=source.indexOf(end);
    assert(a>=0&&b>a&&source.indexOf(start,a+1)===-1,'unique '+name+' block');
    source=source.slice(0,a)+source.slice(b+end.length);
  }
  const start='                <!-- BEGIN inverse branch proof -->\n';
  const end='                <!-- END inverse branch proof -->\n';
  const a=source.indexOf(start),b=source.indexOf(end);
  assert(a>=0&&b>a&&source.indexOf(start,a+1)===-1,'unique exercise block');
  return Buffer.from(source.slice(0,a)+source.slice(b+end.length));
}
module.exports={previousPage};
