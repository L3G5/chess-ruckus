import {
  ArrowLeft, ArrowLeftRight, ArrowRight, BookOpen, Boxes, Camera, Check, ChevronDown, ChevronLeft,
  ChessKing, ChessPawn, ChessKnight, ChessRook, ChessQueen, ChessBishop, CircleHelp,
  CirclePlay, Copy, Crown, Dices, Download, Drama, Eye, Flag, Grid2X2, Headphones,
  ImagePlus, List, ListVideo, Maximize, Minimize, Minus, Move3D, Pause, Play, Plus, Redo2,
  RefreshCw, RotateCcw, RotateCw, ScrollText, Search, Settings, Shuffle, SkipForward, Sparkles, Speech, Star, CircleStar,
  Trash2, Undo2, Users, Volume2, VolumeX, X, ZoomIn, type IconNode,
} from 'lucide'
import type { Role } from '../../work/chess/types'

const icons = {
  ArrowLeft,ArrowLeftRight,ArrowRight,BookOpen,Boxes,Camera,Check,ChevronDown,ChevronLeft,CircleHelp,
  CirclePlay,Copy,Crown,Dices,Download,Drama,Eye,Flag,Grid2X2,Headphones,ImagePlus,List,ListVideo,
  Maximize,Minimize,Minus,Move3D,Pause,Play,Plus,Redo2,RefreshCw,RotateCcw,RotateCw,ScrollText,
  Search,Settings,Shuffle,SkipForward,Sparkles,Speech,Star,CircleStar,Trash2,Undo2,Users,Volume2,VolumeX,X,ZoomIn,
  k:ChessKing,p:ChessPawn,n:ChessKnight,r:ChessRook,q:ChessQueen,b:ChessBishop,
}
export type Icon = keyof typeof icons
function draw(node:IconNode) {
  return node.map(([tag,props])=>'<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
}

export function icon(name:Icon,size=22,weight=1.8) {
  return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+weight+'">'+draw(icons[name])+'</svg>'
}
export const glyphs:Record<Role,string>={p:'♟',r:'♜',n:'♞',b:'♝',q:'♛',k:'♚'}

export const $=<T extends HTMLElement=HTMLElement>(selector:string,scope:ParentNode=document):T=>{
  const el=scope.querySelector<T>(selector)
  if(!el) throw new Error('No element '+selector)
  return el
}
export const button=(label:string,name:Icon,action:string,cl='icon-btn',text=false)=>
  '<button class="'+cl+'" type="button" data-do="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(name)+(text?'<span>'+label+'</span>':'')+'</button>'
export function escapeHTML(str:string) {
  return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
}
