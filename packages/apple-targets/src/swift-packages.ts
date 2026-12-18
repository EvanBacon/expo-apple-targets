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

function getPackageIdentity(url: string) {
  return url
    .toLowerCase()
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");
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

  if (swiftPackage.url) {
    if (!swiftPackage.version) {
      throw new Error(
        `[bacons/apple-targets] Swift package "${swiftPackage.url}" needs a version.`,
      );
    }
    const requirement = getSwiftPackageRequirement(swiftPackage.version);
    const existing = references.find(
      (reference): reference is XCRemoteSwiftPackageReference =>
        XCRemoteSwiftPackageReference.is(reference) &&
        !!reference.props.repositoryURL &&
        getPackageIdentity(reference.props.repositoryURL) ===
          getPackageIdentity(swiftPackage.url!),
    );
    if (existing) {
      existing.props.requirement = requirement;
      return existing;
    }
    const reference = XCRemoteSwiftPackageReference.create(project, {
      repositoryURL: swiftPackage.url,
      requirement,
    });
    references.push(reference);
    return reference;
  }

  const projectRoot = project.getProjectRoot();
  const packagePath = path.resolve(targetDirectory, swiftPackage.path!);
  const existing = references.find(
    (reference): reference is XCLocalSwiftPackageReference =>
      XCLocalSwiftPackageReference.is(reference) &&
      path.resolve(projectRoot, reference.props.relativePath) === packagePath,
  );
  if (existing) {
    return existing;
  }
  const reference = XCLocalSwiftPackageReference.create(project, {
    relativePath: path
      .relative(projectRoot, packagePath)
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
      !swiftPackage.products.length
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
