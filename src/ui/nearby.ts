import type {Nearby} from '../online/nearby'
import {button,escapeHTML,icon} from './icons'
import {DIRECT_LIMIT,directInvitation,type DirectReason} from '../../work/room-direct'

export const localNote='<p class="network-note">'+icon('Users',17)+
  '<span>On the same Wi-Fi? Send each guest a private invitation and paste their reply. This uses a direct connection without a room service. Keep both tabs open.</span></p>'

export const guestNote='<p class="network-note">'+icon('Users',17)+
  '<span>Keep this tab open and use the host’s Wi-Fi. Send your reply only to the person who invited you. Photos and comedy preferences stay on your device.</span></p>'

const issues:Record<DirectReason,string>={
  invalid:'That text looks incomplete. Copy it again, all the way to the end.',
  wrongKind:'Check who sent the message. The guest needs the invitation and the host needs the reply.',
  mismatch:'This is for a different invitation. Ask for the reply to the latest one.',
  busy:'A connection is already in progress.',
  duplicate:'This invitation has already been used.',
  cancelled:'Connection cancelled.',
  webRTC:'Direct play needs WebRTC. Try Chrome on both devices.',
  format:'This browser could not open the invitation. Try Chrome on both devices.',
  timeout:'That invitation expired. Start again with a new invitation.',
  route:'The devices couldn’t connect directly. Check the Wi-Fi, then try a new invitation in Chrome on both devices.',
}

export function outgoing(pair:Nearby){
  if(!pair.output)return ''
  return pair.host&&location.protocol!=='file:'?
    directInvitation(location.href,pair.output,document.documentElement.lang):pair.output
}

export function pairingPanel(pair:Nearby){
  let actions=button('Cancel','X','cancel','simple',true)
  const {step,host,message}=pair
  let body='<div class="pairing" data-step="'+step+'">'
  const status=(label:string)=>'<p class="room-status" role="status">'+label+'</p>'
  const title=(n:number,label:string,input=false)=>'<h3><b>'+n+'</b>'+
    (input?'<label for="pair-input">'+label+'</label>':'<span>'+label+'</span>')+'</h3>'
  if(step==='failed'){
    body+=status(issues[message??'route'])
    actions+=button('Try again','RefreshCw','pair','action gold',true)
  }else if(step==='working'||step==='connecting'){
    body+=status(step==='working'?'Preparing a direct connection…':'Connecting the two devices…')
  }else{
    if(step==='offer'||step==='answer'){
      body+=title(1,host?'Invite one guest':'Send your reply to the host')
      body+='<p class="tip">'+(host?'Share privately with one person on the same Wi-Fi. Stay in this tab.':
        'Send this reply right away. The host needs it to finish connecting.')+'</p>'
      body+=button(host?'Copy invitation':'Copy reply','Copy','pair-copy','action gold',true)
      body+='<input id="pair-output" autocomplete="off" aria-label="Copy this text" readonly hidden>'
    }
    if(step==='answer'){
      body+=status('Waiting for the host to paste your reply…')
    }else{
      const label=host?'Paste their reply':'Paste a fresh Wi-Fi invitation from the host'
      body+=title(host?2:1,label,true)+
        '<input id="pair-input" type="text" enterkeyhint="go" autocapitalize="off" spellcheck="false" autocomplete="off" aria-describedby="pair-hint" maxlength="'+
        DIRECT_LIMIT+'" value="'+escapeHTML(pair.input)+'">'+
        '<p class="tip" id="pair-hint">'+(host?'Each guest needs a separate invitation.':
        'Use the original tab to return to your seat.')+'</p>'
      if(message)body+='<p class="pair-error" role="alert">'+issues[message]+'</p>'
      actions+=button(host?'Connect':'Create reply','ArrowRight','pair-submit','action gold',true)
    }
  }
  return {body:body+'</div>',actions}
}
