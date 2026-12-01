import { ReadingLoader } from "@/components/DocLoaders";
import { getDict } from "@/lib/locale";

export default async function Loading() {
  const d = await getDict();
  return <ReadingLoader page labels={d.loader.page} slowHint={d.loader.wake} />;
}
