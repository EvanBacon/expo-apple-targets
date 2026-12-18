import {
  PBXBuildFile,
  PBXNativeTarget,
  XCLocalSwiftPackageReference,
  XCRemoteSwiftPackageReference,
  XCSwiftPackageProductDependency,
  XcodeProject,
} from "@bacons/xcode";
import type { XCSwiftPackageVersionRequirement } from "@bacons/xcode/json";
import path from "path";

import type { SwiftPackage } from "./config";

/** The name Swift Package Manager tells packages apart by: the last path component, lowercased. */
function getPackageIdentity(location: string) {
  const trimmed = location.replace(/\/+$/, "");
  return trimmed
    .slice(trimmed.lastIndexOf("/") + 1)
    .replace(/\.git$/i, "")
    .toLowerCase();
}

function getRepositoryKey(url: string) {
  return url
    .toLowerCase()
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");
}

function getReferenceLocation(reference: unknown) {
  if (XCRemoteSwiftPackageReference.is(reference)) {
    return reference.props.repositoryURL;
  }
  if (XCLocalSwiftPackageReference.is(reference)) {
    return reference.props.relativePath;
  }
  return undefined;
}

export function getSwiftPackageRequirement(
  version: string,
): XCSwiftPackageVersionRequirement {
  const match = version
    .trim()
    .match(/^([~^]?)(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)$/);
  if (!match) {
    throw new Error(
      `[bacons/apple-targets] Invalid Swift package version "${version}". Expected "^1.2.3", "~1.2.3", or "1.2.3".`,
    );
  }
  const [, prefix, minimumVersion] = match;
  if (prefix === "^") {
    return { kind: "upToNextMajorVersion", minimumVersion };
  }
  if (prefix === "~") {
    return { kind: "upToNextMinorVersion", minimumVersion };
  }
  return { kind: "exactVersion", version: minimumVersion };
}

function ensurePackageReference(
  project: XcodeProject,
  swiftPackage: SwiftPackage,
  targetDirectory: string,
): XCLocalSwiftPackageReference | XCRemoteSwiftPackageReference {
  const references = (project.rootObject.props.packageReferences ??= []);
  const projectRoot = project.getProjectRoot();
  const location = swiftPackage.url ?? swiftPackage.path!;
  const identity = getPackageIdentity(location);
  const packagePath = swiftPackage.path
    ? path.resolve(targetDirectory, swiftPackage.path)
    : undefined;

  const existing = references.find((reference) => {
    const referenceLocation = getReferenceLocation(reference);
    return (
      referenceLocation !== undefined &&
      getPackageIdentity(referenceLocation) === identity
    );
  }) as
    | XCLocalSwiftPackageReference
    | XCRemoteSwiftPackageReference
    | undefined;

  if (existing) {
    const isSamePackage = swiftPackage.url
      ? XCRemoteSwiftPackageReference.is(existing) &&
        !!existing.props.repositoryURL &&
        getRepositoryKey(existing.props.repositoryURL) ===
          getRepositoryKey(swiftPackage.url)
      : XCLocalSwiftPackageReference.is(existing) &&
        path.resolve(projectRoot, existing.props.relativePath) === packagePath;
    if (!isSamePackage) {
      throw new Error(
        `[bacons/apple-targets] Swift package "${location}" has the identity "${identity}", the same as "${getReferenceLocation(
          existing,
        )}" in the Xcode project. Xcode cannot resolve two packages with one identity.`,
      );
    }
  }

  if (swiftPackage.url) {
    if (!swiftPackage.version) {
      throw new Error(
        `[bacons/apple-targets] Swift package "${swiftPackage.url}" needs a version.`,
      );
    }
    const requirement = getSwiftPackageRequirement(swiftPackage.version);
    if (existing) {
      (existing as XCRemoteSwiftPackageReference).props.requirement =
        requirement;
      return existing;
    }
    const reference = XCRemoteSwiftPackageReference.create(project, {
      repositoryURL: swiftPackage.url,
      requirement,
    });
    references.push(reference);
    return reference;
  }

  if (existing) {
    return existing;
  }
  const reference = XCLocalSwiftPackageReference.create(project, {
    relativePath: path
      .relative(projectRoot, packagePath!)
      .split(path.sep)
      .join("/"),
  });
  references.push(reference);
  return reference;
}

/** Links Swift package products to a target, reusing package references that already exist. */
export function applySwiftPackages(
  project: XcodeProject,
  target: PBXNativeTarget,
  swiftPackages: SwiftPackage[],
  targetDirectory: string,
) {
  for (const swiftPackage of swiftPackages) {
    if (!!swiftPackage.path === !!swiftPackage.url) {
      throw new Error(
        `[bacons/apple-targets] Swift packages need either a "path" or a "url": ${JSON.stringify(
          swiftPackage,
        )}`,
      );
    }
    if (
      !Array.isArray(swiftPackage.products) ||
      !swiftPackage.products.length ||
      !swiftPackage.products.every(
        (product) => typeof product === "string" && !!product,
      )
    ) {
      throw new Error(
        `[bacons/apple-targets] Swift package "${
          swiftPackage.path ?? swiftPackage.url
        }" needs a list of products.`,
      );
    }

    const reference = ensurePackageReference(
      project,
      swiftPackage,
      targetDirectory,
    );
    const dependencies = (target.props.packageProductDependencies ??= []);
    const frameworksPhase = target.getFrameworksBuildPhase();

    for (const productName of swiftPackage.products) {
      let dependency = dependencies.find(
        (dependency) =>
          dependency.props.productName === productName &&
          dependency.props.package === reference,
      );
      if (!dependency) {
        dependency = XCSwiftPackageProductDependency.create(project, {
          package: reference,
          productName,
        });
        dependencies.push(dependency);
      }

      if (
        !frameworksPhase.props.files.some(
          (file) => file.props.productRef === dependency,
        )
      ) {
        frameworksPhase.props.files.push(
          PBXBuildFile.create(project, { productRef: dependency } as any),
        );
      }
    }
  }
}
