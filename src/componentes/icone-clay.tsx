import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faInstagram } from "@fortawesome/free-brands-svg-icons/faInstagram";
import { faYoutube } from "@fortawesome/free-brands-svg-icons/faYoutube";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons/faArrowLeft";
import { faBasketShopping } from "@fortawesome/free-solid-svg-icons/faBasketShopping";
import { faCalendarDays } from "@fortawesome/free-solid-svg-icons/faCalendarDays";
import { faChampagneGlasses } from "@fortawesome/free-solid-svg-icons/faChampagneGlasses";
import { faDrumstickBite } from "@fortawesome/free-solid-svg-icons/faDrumstickBite";
import { faEllipsis } from "@fortawesome/free-solid-svg-icons/faEllipsis";
import { faGamepad } from "@fortawesome/free-solid-svg-icons/faGamepad";
import { faGear } from "@fortawesome/free-solid-svg-icons/faGear";
import { faBell } from "@fortawesome/free-solid-svg-icons/faBell";
import { faHouse } from "@fortawesome/free-solid-svg-icons/faHouse";
import { faLink } from "@fortawesome/free-solid-svg-icons/faLink";
import { faListCheck } from "@fortawesome/free-solid-svg-icons/faListCheck";
import { faReceipt } from "@fortawesome/free-solid-svg-icons/faReceipt";
import { faCoins } from "@fortawesome/free-solid-svg-icons/faCoins";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons/faTriangleExclamation";
import { faShareNodes } from "@fortawesome/free-solid-svg-icons/faShareNodes";
import { faUser } from "@fortawesome/free-solid-svg-icons/faUser";
import { faUsers } from "@fortawesome/free-solid-svg-icons/faUsers";
import { faPlus } from "@fortawesome/free-solid-svg-icons/faPlus";
import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";

export type NomeIconeClay =
  | "festa"
  | "inicio"
  | "pessoas"
  | "churrasco"
  | "compras"
  | "nota"
  | "tarefas"
  | "brincadeiras"
  | "mais"
  | "compartilhar"
  | "ajustes"
  | "eu"
  | "calendario"
  | "voltar"
  | "youtube"
  | "instagram"
  | "link"
  | "pagamento"
  | "aviso"
  | "notificacao"
  | "fechar"
  | "adicionar";

type TamanhoIconeClay = "sm" | "md" | "lg";
type TomIconeClay = "purple" | "pink" | "blue" | "mint" | "yellow" | "orange";

const TOM_DO_ICONE: Record<NomeIconeClay, TomIconeClay> = {
  festa: "pink",
  inicio: "purple",
  pessoas: "blue",
  churrasco: "orange",
  compras: "mint",
  nota: "yellow",
  tarefas: "yellow",
  brincadeiras: "pink",
  mais: "purple",
  compartilhar: "blue",
  ajustes: "purple",
  eu: "pink",
  calendario: "yellow",
  voltar: "yellow",
  youtube: "pink",
  instagram: "pink",
  link: "yellow",
  pagamento: "mint",
  aviso: "yellow",
  notificacao: "blue",
  fechar: "blue",
  adicionar: "mint",
};

const ICONE_FA: Record<NomeIconeClay, IconDefinition> = {
  festa: faChampagneGlasses,
  inicio: faHouse,
  pessoas: faUsers,
  churrasco: faDrumstickBite,
  compras: faBasketShopping,
  nota: faReceipt,
  tarefas: faListCheck,
  brincadeiras: faGamepad,
  mais: faEllipsis,
  compartilhar: faShareNodes,
  ajustes: faGear,
  eu: faUser,
  calendario: faCalendarDays,
  voltar: faArrowLeft,
  youtube: faYoutube,
  instagram: faInstagram,
  link: faLink,
  pagamento: faCoins,
  aviso: faTriangleExclamation,
  notificacao: faBell,
  fechar: faXmark,
  adicionar: faPlus,
};

export function IconeClay({
  nome,
  tamanho = "md",
}: {
  nome: NomeIconeClay;
  tamanho?: TamanhoIconeClay;
}) {
  return (
    <span className={`icone-clay icone-clay-${tamanho} tom-${TOM_DO_ICONE[nome]}`} aria-hidden="true">
      <FontAwesomeIcon icon={ICONE_FA[nome]} />
    </span>
  );
}

export function TituloComIcone({
  icone,
  children,
}: {
  icone: NomeIconeClay;
  children: ReactNode;
}) {
  return (
    <span className="titulo-com-icone">
      <IconeClay nome={icone} tamanho="sm" />
      <span>{children}</span>
    </span>
  );
}
