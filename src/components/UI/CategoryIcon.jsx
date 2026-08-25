import {
  Airplane, Armchair, Baby, Bank, Bicycle, BookOpen, Briefcase, Bus, Car, ChartLineUp,
  CreditCard, DeviceMobile, DotsThree, Drop, Flame, FirstAidKit, ForkKnife, GameController,
  GasPump, Gift, GraduationCap, Hammer, HandHeart, Heart, Heartbeat, House, Laptop,
  Lightning, MonitorPlay, MusicNotes, Popcorn, PawPrint, PiggyBank, ShieldCheck, ShoppingCart,
  Smiley, Star, Tag, TShirt, Tree, Umbrella, User, WifiHigh, Wrench,
} from '@phosphor-icons/react';

/** Curated, tree-shakeable map from the kebab-case icon keys stored in the database to their Phosphor components. */
const ICON_MAP = {
  airplane: Airplane, armchair: Armchair, baby: Baby, bank: Bank, bicycle: Bicycle,
  'book-open': BookOpen, briefcase: Briefcase, bus: Bus, car: Car, 'chart-line-up': ChartLineUp,
  'credit-card': CreditCard, 'device-mobile': DeviceMobile, 'dots-three': DotsThree, drop: Drop,
  flame: Flame, 'first-aid-kit': FirstAidKit, 'fork-knife': ForkKnife, 'game-controller': GameController,
  'gas-pump': GasPump, gift: Gift, 'graduation-cap': GraduationCap, hammer: Hammer,
  'hand-heart': HandHeart, heart: Heart, heartbeat: Heartbeat, home: House, house: House,
  laptop: Laptop, lightning: Lightning, 'monitor-play': MonitorPlay, 'music-notes': MusicNotes,
  popcorn: Popcorn, 'paw-print': PawPrint, 'piggy-bank': PiggyBank, 'shield-check': ShieldCheck,
  'shopping-cart': ShoppingCart, smiley: Smiley, star: Star, tag: Tag, 't-shirt': TShirt,
  tree: Tree, umbrella: Umbrella, user: User, 'wifi-high': WifiHigh, wrench: Wrench,
};

/**
 * Renders a Phosphor icon by its kebab-case name, falling back to a generic
 * tag icon if the name isn't in the curated set.
 * @param {{name:string,size?:number,weight?:string,color?:string,className?:string}} props
 */
export default function CategoryIcon({ name, size = 20, weight = 'regular', color, className }) {
  const IconComponent = ICON_MAP[name] || Tag;
  return <IconComponent size={size} weight={weight} color={color} className={className} />;
}
