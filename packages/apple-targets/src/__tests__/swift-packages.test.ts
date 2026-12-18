import {
  PBXNativeTarget,
  XCLocalSwiftPackageReference,
  XCRemoteSwiftPackageReference,
  XcodeProject,
} from "@bacons/xcode";

// Jest 26 cannot resolve the `node:` imports in @bacons/xcode.
jest.mock("node:fs", () => jest.requireActual("fs"), { virtual: true });
jest.mock("node:os", () => jest.requireActual("os"), { virtual: true });
jest.mock("node:path", () => jest.requireActual("path"), { virtual: true });

import {
  applySwiftPackages,
  getSwiftPackageRequirement,
} from "../swift-packages";

const PROJECT_ROOT = "/fake/project";
const TARGET_DIRECTORY = `${PROJECT_ROOT}/targets/widget`;

function createProject() {
  const project = new XcodeProject(
    `${PROJECT_ROOT}/ios/app.xcodeproj/project.pbxproj`,
    {
      archiveVersion: 1,
      objectVersion: 77,
      classes: {},
      rootObject: "ROOT",
      objects: {
        ROOT: {
          isa: "PBXProject",
          buildConfigurationList: "PROJECT_CONFIGS",
          mainGroup: "MAIN_GROUP",
          targets: ["TARGET"],
          attributes: { LastUpgradeCheck: "1600" },
          compatibilityVersion: "Xcode 14.0",
          developmentRegion: "en",
          hasScannedForEncodings: 0,
          knownRegions: ["en"],
          projectDirPath: "",
          projectRoot: "",
        },
        MAIN_GROUP: { isa: "PBXGroup", children: [], sourceTree: "<group>" },
        PROJECT_CONFIGS: {
          isa: "XCConfigurationList",
          buildConfigurations: [],
          defaultConfigurationIsVisible: 0,
        },
        TARGET_CONFIGS: {
          isa: "XCConfigurationList",
          buildConfigurations: [],
          defaultConfigurationIsVisible: 0,
        },
        TARGET: {
          isa: "PBXNativeTarget",
          buildConfigurationList: "TARGET_CONFIGS",
          buildPhases: [],
          buildRules: [],
          dependencies: [],
          name: "widget",
          productName: "widget",
          productType: "com.apple.product-type.app-extension",
        },
      },
    } as any,
  );
  const target = project.rootObject.props.targets[0] as PBXNativeTarget;
  return { project, target };
}

function getProductRefs(target: PBXNativeTarget) {
  return target
    .getFrameworksBuildPhase()
    .props.files.map((file) => file.props.productRef?.props.productName);
}

describe(getSwiftPackageRequirement, () => {
  it("parses npm-style version requirements", () => {
    expect(getSwiftPackageRequirement("^5.10.0")).toEqual({
      kind: "upToNextMajorVersion",
      minimumVersion: "5.10.0",
    });
    expect(getSwiftPackageRequirement("~1.2.3")).toEqual({
      kind: "upToNextMinorVersion",
      minimumVersion: "1.2.3",
    });
    expect(getSwiftPackageRequirement("1.2.3")).toEqual({
      kind: "exactVersion",
      version: "1.2.3",
    });
  });

  it("throws on unsupported versions", () => {
    expect(() => getSwiftPackageRequirement("main")).toThrow(
      /Invalid Swift package version/,
    );
    expect(() => getSwiftPackageRequirement("1.2.3abc")).toThrow(
      /Invalid Swift package version/,
    );
  });
});

describe(applySwiftPackages, () => {
  it("links a local package relative to the target directory", () => {
    const { project, target } = createProject();

    applySwiftPackages(
      project,
      target,
      [{ path: "../../packages/Shared", products: ["Shared", "SharedUI"] }],
      TARGET_DIRECTORY,
    );

    const references = project.rootObject.props.packageReferences!;
    expect(references).toHaveLength(1);
    expect(XCLocalSwiftPackageReference.is(references[0])).toBe(true);
    expect(references[0].props).toEqual(
      expect.objectContaining({ relativePath: "../packages/Shared" }),
    );
    expect(
      target.props.packageProductDependencies!.map(
        (dependency) => dependency.props.productName,
      ),
    ).toEqual(["Shared", "SharedUI"]);
    expect(getProductRefs(target)).toEqual(["Shared", "SharedUI"]);
  });

  it("links a remote package", () => {
    const { project, target } = createProject();

    applySwiftPackages(
      project,
      target,
      [
        {
          url: "https://github.com/Alamofire/Alamofire",
          version: "^5.10.0",
          products: ["Alamofire"],
        },
      ],
      TARGET_DIRECTORY,
    );

    const [reference] = project.rootObject.props.packageReferences!;
    expect(XCRemoteSwiftPackageReference.is(reference)).toBe(true);
    expect(reference.props).toEqual(
      expect.objectContaining({
        repositoryURL: "https://github.com/Alamofire/Alamofire",
        requirement: {
          kind: "upToNextMajorVersion",
          minimumVersion: "5.10.0",
        },
      }),
    );
    expect(getProductRefs(target)).toEqual(["Alamofire"]);
  });

  it("does not duplicate anything when applied again", () => {
    const { project, target } = createProject();
    const swiftPackages = [
      { path: "../../packages/Shared", products: ["Shared"] },
      {
        url: "https://github.com/Alamofire/Alamofire",
        version: "^5.10.0",
        products: ["Alamofire"],
      },
    ];

    applySwiftPackages(project, target, swiftPackages, TARGET_DIRECTORY);
    const first = JSON.stringify(project.toJSON());
    applySwiftPackages(project, target, swiftPackages, TARGET_DIRECTORY);

    expect(JSON.stringify(project.toJSON())).toBe(first);
    expect(project.rootObject.props.packageReferences).toHaveLength(2);
    expect(getProductRefs(target)).toEqual(["Shared", "Alamofire"]);
  });

  it("keeps package references added by other tools", () => {
    const { project, target } = createProject();
    const other = XCLocalSwiftPackageReference.create(project, {
      relativePath: "build/generated/autolinking",
    });
    project.rootObject.props.packageReferences = [other];

    applySwiftPackages(
      project,
      target,
      [{ path: "../../packages/Shared", products: ["Shared"] }],
      TARGET_DIRECTORY,
    );

    expect(project.rootObject.props.packageReferences).toEqual([
      other,
      expect.any(XCLocalSwiftPackageReference),
    ]);
  });

  it("reuses a local package that is already referenced", () => {
    const { project, target } = createProject();
    const existing = XCLocalSwiftPackageReference.create(project, {
      relativePath: "../packages/Shared/",
    });
    project.rootObject.props.packageReferences = [existing];

    applySwiftPackages(
      project,
      target,
      [{ path: "../../packages/Shared", products: ["Shared"] }],
      TARGET_DIRECTORY,
    );

    expect(project.rootObject.props.packageReferences).toEqual([existing]);
    expect(target.props.packageProductDependencies![0].props.package).toBe(
      existing,
    );
  });

  it("reuses a remote package listed under a different form of its URL", () => {
    const { project, target } = createProject();
    const existing = XCRemoteSwiftPackageReference.create(project, {
      repositoryURL: "https://github.com/Alamofire/Alamofire.git",
      requirement: { kind: "exactVersion", version: "5.9.0" },
    });
    project.rootObject.props.packageReferences = [existing];

    applySwiftPackages(
      project,
      target,
      [
        {
          url: "https://github.com/alamofire/Alamofire/",
          version: "^5.10.0",
          products: ["Alamofire"],
        },
      ],
      TARGET_DIRECTORY,
    );

    expect(project.rootObject.props.packageReferences).toEqual([existing]);
    expect(existing.props.requirement).toEqual({
      kind: "upToNextMajorVersion",
      minimumVersion: "5.10.0",
    });
  });

  it("throws when another package in the project has the same identity", () => {
    const { project, target } = createProject();
    project.rootObject.props.packageReferences = [
      XCRemoteSwiftPackageReference.create(project, {
        repositoryURL: "https://github.com/someone/Shared.git",
        requirement: { kind: "exactVersion", version: "1.0.0" },
      }),
    ];

    expect(() =>
      applySwiftPackages(
        project,
        target,
        [{ path: "../../packages/Shared", products: ["Shared"] }],
        TARGET_DIRECTORY,
      ),
    ).toThrow(/has the identity "shared"/);
    expect(() =>
      applySwiftPackages(
        project,
        target,
        [
          {
            url: "git@github.com:other/shared.git",
            version: "1.0.0",
            products: ["Shared"],
          },
        ],
        TARGET_DIRECTORY,
      ),
    ).toThrow(/has the identity "shared"/);
  });

  it("requires product names", () => {
    const { project, target } = createProject();

    expect(() =>
      applySwiftPackages(
        project,
        target,
        [{ path: "../../packages/Shared", products: [""] }],
        TARGET_DIRECTORY,
      ),
    ).toThrow(/needs a list of products/);
  });

  it("requires products", () => {
    const { project, target } = createProject();

    expect(() =>
      applySwiftPackages(
        project,
        target,
        [{ path: "../../packages/Shared" } as any],
        TARGET_DIRECTORY,
      ),
    ).toThrow(/needs a list of products/);
  });

  it("requires either a path or a url", () => {
    const { project, target } = createProject();

    expect(() =>
      applySwiftPackages(
        project,
        target,
        [{ products: ["Shared"] }],
        TARGET_DIRECTORY,
      ),
    ).toThrow(/either a "path" or a "url"/);
  });

  it("requires a version for a remote package", () => {
    const { project, target } = createProject();

    expect(() =>
      applySwiftPackages(
        project,
        target,
        [
          {
            url: "https://github.com/Alamofire/Alamofire",
            products: ["Alamofire"],
          },
        ],
        TARGET_DIRECTORY,
      ),
    ).toThrow(/needs a version/);
  });
});
