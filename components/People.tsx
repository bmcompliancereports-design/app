import Image from "next/image";
/** The supplied group photo of the Sangguniang Barangay and Sangguniang Kabataan, with only its background removed. */
export const People = ({ priority, eager, sizes = "(min-width: 1560px) 1560px, 100vw" }: { priority?: boolean; eager?: boolean; sizes?: string }) =>
  <Image src="/art/group.webp" width={2508} height={941} alt="Ang Sangguniang Barangay at Sangguniang Kabataan ng Batong Malake" className="people" sizes={sizes} priority={priority} loading={eager ? "eager" : undefined} />;
