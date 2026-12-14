import type { SvgComponent } from 'astro/types'
import { Fragment, useState, type ReactNode } from 'react'
import DropdownIcon from './DropdownIcon'
import { assetSrc } from '../../util/assetSrc'

type DropdownListProps<T> = {
    sectionName: string
    items: T[]
    getHeading: (item: T) => ReactNode
    renderContent: (item: T) => ReactNode
    getKey?: (item: T, index: number) => string | number
    tabImage?: (item: T) => (SvgComponent & ImageMetadata) | undefined
    classNames: {
        block: string
        heading: string
        copy: string
    }
}

export default function DropdownList<T>({
    sectionName,
    items,
    getHeading,
    renderContent,
    getKey,
    tabImage,
    classNames,
}: DropdownListProps<T>) {
    const [expandedBlocks, setExpandedBlocks] = useState<(string | number)[]>(
        [0] // set the first accordion content to be expanded by default upon entering the page
    )

    return (
        <>
            {items.map((item, index) => {
                const key = getKey ? getKey(item, index) : index
                const dropdownBlockId = `${sectionName}-dropdown-${key}`
                const isExpanded = expandedBlocks.includes(key)
                const isLastBlock = index === items.length - 1

                return (
                    <Fragment key={key}>
                        <div className={classNames.block}>
                            <div
                                className={classNames.heading}
                                onClick={() => {
                                    setExpandedBlocks((prev) =>
                                        prev.includes(key)
                                            ? prev.filter((i) => i !== key)
                                            : [...prev, key]
                                    )
                                }}
                            >
                                <h2>{getHeading(item)}</h2>

                                <button
                                    type="button"
                                    className="dropdown-button"
                                    aria-expanded={isExpanded}
                                    aria-controls={dropdownBlockId}
                                    aria-label={
                                        isExpanded
                                            ? `Collapse ${getHeading(item)} section`
                                            : `Expand ${getHeading(item)} section`
                                    }
                                >
                                    <DropdownIcon />
                                </button>
                            </div>

                            {isExpanded && (
                                <div
                                    id={dropdownBlockId}
                                    className={classNames.copy}
                                >
                                    {tabImage && (
                                        <>
                                            <br />
                                            <img
                                                src={assetSrc(tabImage(item))}
                                                alt=""
                                            />
                                            <br />
                                        </>
                                    )}

                                    {renderContent(item)}
                                </div>
                            )}
                        </div>

                        {!isLastBlock && <hr />}
                    </Fragment>
                )
            })}
        </>
    )
}
