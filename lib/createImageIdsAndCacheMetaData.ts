import { wadors, type Types } from "@cornerstonejs/dicom-image-loader"

type Series = {
  StudyInstanceUID: string
  SeriesInstanceUID: string
  wadoRsRoot: string
}

/** A public chest CT that both pages show. */
export const chestCT: Series = {
  StudyInstanceUID:
    "1.3.6.1.4.1.14519.5.2.1.7009.2403.334240657131972136850343327463",
  SeriesInstanceUID:
    "1.3.6.1.4.1.14519.5.2.1.7009.2403.226151125820845824875394858561",
  wadoRsRoot: "https://d14fa38qiwhyfd.cloudfront.net/dicomweb",
}

/**
 * Fetches the metadata of a series from a DICOMweb server, hands it to the
 * image loader, and returns one imageId for each image.
 */
export default async function createImageIdsAndCacheMetaData(
  { StudyInstanceUID, SeriesInstanceUID, wadoRsRoot }: Series,
  signal: AbortSignal
) {
  const seriesUrl = `${wadoRsRoot}/studies/${StudyInstanceUID}/series/${SeriesInstanceUID}`
  const response = await fetch(`${seriesUrl}/metadata`, { signal })

  if (!response.ok) {
    throw new Error(`The DICOMweb server answered with ${response.status}`)
  }

  const instances: Types.WADORSMetaData[] = await response.json()

  return instances.map((instance) => {
    const [sopInstanceUID] = instance["00080018"].Value as string[]
    const imageId = `wadors:${seriesUrl}/instances/${sopInstanceUID}/frames/1`

    wadors.metaDataManager.add(imageId, instance)
    return imageId
  })
}
