import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faInstagram } from "@fortawesome/free-brands-svg-icons/faInstagram";
import { faPix } from "@fortawesome/free-brands-svg-icons/faPix";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons/faWhatsapp";
import { faYoutube } from "@fortawesome/free-brands-svg-icons/faYoutube";
import { faArrowDown } from "@fortawesome/free-solid-svg-icons/faArrowDown";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons/faArrowLeft";
import { faArrowUp } from "@fortawesome/free-solid-svg-icons/faArrowUp";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons/faArrowUpRightFromSquare";
import { faBasketShopping } from "@fortawesome/free-solid-svg-icons/faBasketShopping";
import { faBell } from "@fortawesome/free-solid-svg-icons/faBell";
import { faBold } from "@fortawesome/free-solid-svg-icons/faBold";
import { faCalendarDays } from "@fortawesome/free-solid-svg-icons/faCalendarDays";
import { faCamera } from "@fortawesome/free-solid-svg-icons/faCamera";
import { faChampagneGlasses } from "@fortawesome/free-solid-svg-icons/faChampagneGlasses";
import { faCheck } from "@fortawesome/free-solid-svg-icons/faCheck";
import { faCircleQuestion } from "@fortawesome/free-solid-svg-icons/faCircleQuestion";
import { faCoins } from "@fortawesome/free-solid-svg-icons/faCoins";
import { faCopy } from "@fortawesome/free-solid-svg-icons/faCopy";
import { faCrown } from "@fortawesome/free-solid-svg-icons/faCrown";
import { faDownload } from "@fortawesome/free-solid-svg-icons/faDownload";
import { faDrumstickBite } from "@fortawesome/free-solid-svg-icons/faDrumstickBite";
import { faEllipsis } from "@fortawesome/free-solid-svg-icons/faEllipsis";
import { faFaceLaughWink } from "@fortawesome/free-solid-svg-icons/faFaceLaughWink";
import { faFaceMeh } from "@fortawesome/free-solid-svg-icons/faFaceMeh";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons/faFaceSmile";
import { faFlagCheckered } from "@fortawesome/free-solid-svg-icons/faFlagCheckered";
import { faGamepad } from "@fortawesome/free-solid-svg-icons/faGamepad";
import { faGear } from "@fortawesome/free-solid-svg-icons/faGear";
import { faHeading } from "@fortawesome/free-solid-svg-icons/faHeading";
import { faHistory } from "@fortawesome/free-solid-svg-icons/faHistory";
import { faHeart } from "@fortawesome/free-solid-svg-icons/faHeart";
import { faHourglassHalf } from "@fortawesome/free-solid-svg-icons/faHourglassHalf";
import { faHouse } from "@fortawesome/free-solid-svg-icons/faHouse";
import { faItalic } from "@fortawesome/free-solid-svg-icons/faItalic";
import { faKey } from "@fortawesome/free-solid-svg-icons/faKey";
import { faLink } from "@fortawesome/free-solid-svg-icons/faLink";
import { faListCheck } from "@fortawesome/free-solid-svg-icons/faListCheck";
import { faListOl } from "@fortawesome/free-solid-svg-icons/faListOl";
import { faListUl } from "@fortawesome/free-solid-svg-icons/faListUl";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons/faMagnifyingGlass";
import { faPaperPlane } from "@fortawesome/free-solid-svg-icons/faPaperPlane";
import { faPen } from "@fortawesome/free-solid-svg-icons/faPen";
import { faPlus } from "@fortawesome/free-solid-svg-icons/faPlus";
import { faReceipt } from "@fortawesome/free-solid-svg-icons/faReceipt";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons/faRightFromBracket";
import { faRightToBracket } from "@fortawesome/free-solid-svg-icons/faRightToBracket";
import { faRotateLeft } from "@fortawesome/free-solid-svg-icons/faRotateLeft";
import { faShareNodes } from "@fortawesome/free-solid-svg-icons/faShareNodes";
import { faTrash } from "@fortawesome/free-solid-svg-icons/faTrash";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons/faTriangleExclamation";
import { faUser } from "@fortawesome/free-solid-svg-icons/faUser";
import { faUserPlus } from "@fortawesome/free-solid-svg-icons/faUserPlus";
import { faUsers } from "@fortawesome/free-solid-svg-icons/faUsers";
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
  | "adicionar"
  | "copiar"
  | "camera"
  | "salvar"
  | "editar"
  | "remover"
  | "feito"
  | "reabrir"
  | "entrar"
  | "cadastrar"
  | "sair"
  | "voto"
  | "abrirLink"
  | "chave"
  | "pix"
  | "encerrar"
  | "titulo"
  | "negrito"
  | "italico"
  | "lista"
  | "numeros"
  | "conhecer"
  | "instalar"
  | "whatsapp"
  | "tomRustico"
  | "tomBrincadeira"
  | "tomCordial"
  | "historico"
  | "disparar"
  | "entradaCaixa"
  | "saidaCaixa"
  | "faltaCaixa"
  | "coroa"
  | "pesquisa";

type TamanhoIconeClay = "sm" | "md" | "lg";
type TomIconeClay = "purple" | "pink" | "blue" | "mint" | "yellow" | "orange" | "gold";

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
  copiar: "blue",
  camera: "yellow",
  salvar: "mint",
  editar: "blue",
  remover: "pink",
  feito: "mint",
  reabrir: "yellow",
  entrar: "purple",
  cadastrar: "blue",
  sair: "yellow",
  voto: "pink",
  abrirLink: "blue",
  chave: "mint",
  pix: "mint",
  encerrar: "mint",
  titulo: "purple",
  negrito: "purple",
  italico: "purple",
  lista: "blue",
  numeros: "blue",
  conhecer: "purple",
  instalar: "mint",
  whatsapp: "mint",
  tomRustico: "orange",
  tomBrincadeira: "pink",
  tomCordial: "mint",
  historico: "blue",
  disparar: "mint",
  entradaCaixa: "mint",
  saidaCaixa: "pink",
  faltaCaixa: "yellow",
  coroa: "gold",
  pesquisa: "blue",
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
  copiar: faCopy,
  camera: faCamera,
  salvar: faCheck,
  editar: faPen,
  remover: faTrash,
  feito: faCheck,
  reabrir: faRotateLeft,
  entrar: faRightToBracket,
  cadastrar: faUserPlus,
  sair: faRightFromBracket,
  voto: faHeart,
  abrirLink: faArrowUpRightFromSquare,
  chave: faKey,
  pix: faPix,
  encerrar: faFlagCheckered,
  titulo: faHeading,
  negrito: faBold,
  italico: faItalic,
  lista: faListUl,
  numeros: faListOl,
  conhecer: faCircleQuestion,
  instalar: faDownload,
  whatsapp: faWhatsapp,
  tomRustico: faFaceMeh,
  tomBrincadeira: faFaceLaughWink,
  tomCordial: faFaceSmile,
  historico: faHistory,
  disparar: faPaperPlane,
  entradaCaixa: faArrowDown,
  saidaCaixa: faArrowUp,
  faltaCaixa: faHourglassHalf,
  coroa: faCrown,
  pesquisa: faMagnifyingGlass,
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

export function TextoComIcone({
  icone,
  children,
}: {
  icone: NomeIconeClay;
  children: ReactNode;
}) {
  return (
    <>
      <IconeClay nome={icone} tamanho="sm" />
      <span>{children}</span>
    </>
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
