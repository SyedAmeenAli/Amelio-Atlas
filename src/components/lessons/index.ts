import type {ComponentType} from 'react';
import {FixCard,LastWord,Loading,MotionBasics,PhotoPoster} from './ExpA';
import {ButtonStates,FiveStates,FormErrors,PageMoves,ScreenColour} from './ExpB';
import {BrandGuide,LogoBasics,SpacingGrid,TouchReach,TypeMeasure} from './ExpC';
import {ClientStory,FocusMotion,InterfaceText,Metaphor,Product3D} from './ExpD';
/** The live experiment for each hands-on lesson, by lesson id. */
export const EXPERIMENTS:Record<string,ComponentType>={'fix-a-card':FixCard,'last-word':LastWord,'photo-to-poster':PhotoPoster,'loading-states':Loading,'motion-basics':MotionBasics,'page-transitions':PageMoves,'button-states':ButtonStates,'form-errors':FormErrors,'five-states':FiveStates,'screen-colour':ScreenColour,'type-and-measure':TypeMeasure,'spacing-system':SpacingGrid,'logo-basics':LogoBasics,'brand-guidelines':BrandGuide,'touch-design':TouchReach,'focus-and-motion':FocusMotion,'visual-metaphors':Metaphor,'product-3d':Product3D,'interface-text':InterfaceText,'client-presentation':ClientStory};
export {PAIRS} from './Mistakes';
