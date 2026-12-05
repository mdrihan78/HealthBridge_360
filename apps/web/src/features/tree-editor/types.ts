export interface LocalizedText {
  en: string;
  bn: string;
}

export interface ChoiceOption {
  id: string;
  label: LocalizedText;
  symptoms?: string[];
  absent_symptoms?: string[];
  next?: string;
  not_sure?: boolean;
}

export interface DurationOption {
  id: string;
  label: LocalizedText;
  hours: number;
}

export type NodeType = 'single_choice' | 'multi_choice' | 'scale' | 'duration' | 'end';

export interface BaseQuestionNode {
  type: NodeType;
  text?: LocalizedText;
  help?: LocalizedText;
  safety?: boolean;
}

export interface SingleChoiceNode extends BaseQuestionNode {
  type: 'single_choice';
  text: LocalizedText;
  options: ChoiceOption[];
}

export interface MultiChoiceNode extends BaseQuestionNode {
  type: 'multi_choice';
  text: LocalizedText;
  options: ChoiceOption[];
  none_option?: boolean;
  next?: string;
}

export interface ScaleNode extends BaseQuestionNode {
  type: 'scale';
  text: LocalizedText;
  min: number;
  max: number;
  context_key: string;
  next: string;
}

export interface DurationNode extends BaseQuestionNode {
  type: 'duration';
  text: LocalizedText;
  context_key: string;
  options: DurationOption[];
  next: string;
}

export interface EndNode extends BaseQuestionNode {
  type: 'end';
}

export type QuestionNode =
  | SingleChoiceNode
  | MultiChoiceNode
  | ScaleNode
  | DurationNode
  | EndNode;

export interface QuestionTree {
  schema: 1;
  start: string;
  nodes: Record<string, QuestionNode>;
}

export type TreeStatus = 'draft' | 'published' | 'archived';

export interface QuestionTreeRecord {
  id: string;
  version: number;
  name: string;
  status: TreeStatus;
  tree: QuestionTree;
  created_by: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author_name?: string | null;
  node_count?: number;
}

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  id: string;
  nodeId?: string;
  field?: string;
  severity: ValidationSeverity;
  rule: string;
  message: LocalizedText;
}

export interface ValidationStats {
  totalNodes: number;
  choiceNodes: number;
  scaleNodes: number;
  durationNodes: number;
  endNodes: number;
  maxDepth: number;
  unreachableCount: number;
  deadEndCount: number;
  symptomCount: number;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  errorCount: number;
  warningCount: number;
  stats: ValidationStats;
}

export interface SymptomCatalogItem {
  tag: string;
  name_en: string;
  name_bn: string;
  body_area?: string;
  is_sensitive?: boolean;
}

export interface TreeDiffSummary {
  addedNodes: string[];
  removedNodes: string[];
  modifiedNodes: string[];
  startChanged: boolean;
  previousStart?: string;
  newStart?: string;
  totalChanges: number;
}
